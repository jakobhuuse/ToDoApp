import { useState, useRef, useEffect } from "react";
import type { MouseEvent } from "react";
import type { InputChangeEventDetail } from "@ionic/core";
import { App as CapacitorApp } from "@capacitor/app";
import { List, getList, saveLists, initializeLists } from "../data/list";
import {
  IonContent,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonPage,
  IonInput,
  IonButton,
  IonIcon,
  useIonViewWillEnter,
  IonHeader,
  IonToolbar,
  IonTitle,
} from "@ionic/react";
import { trashOutline, arrowBackOutline } from "ionicons/icons";
import { useParams } from "react-router";
import { useHistory } from "react-router-dom";
import "./ViewList.css";

function ViewList() {
  const [list, setList] = useState<List>();
  const params = useParams<{ id: string }>();
  const history = useHistory();
  const [newItemName, setNewItemName] = useState("");
  const inputRef = useRef<HTMLIonInputElement>(null);

  useEffect(() => {
    // Handle Android back button
    const setupBackButton = async () => {
      const backButtonListener = await CapacitorApp.addListener(
        "backButton",
        () => {
          history.push("/home");
        }
      );
      return backButtonListener;
    };

    let listener: { remove: () => void } | null = null;
    setupBackButton().then((l) => {
      listener = l;
    });

    return () => {
      if (listener) {
        listener.remove();
      }
    };
  }, [history]);

  useIonViewWillEnter(() => {
    initializeLists().then(() => {
      const lst = getList(parseInt(params.id, 10));
      if (lst) {
        const ordered = [...lst.items].sort(
          (a, b) => Number(a.done) - Number(b.done)
        );
        lst.items = ordered;
        setList({ ...lst });
        // no automatic focus
      } else {
        // List was deleted, navigate back to home
        history.push("/home");
      }
    });
  });

  const toggleDone = async (index: number) => {
    if (!list) return;
    const newItems = list.items.map((it, i) =>
      i === index ? { ...it, done: !it.done } : it
    );

    const ordered = [...newItems].sort(
      (a, b) => Number(a.done) - Number(b.done)
    );

    const global = getList(list.id);
    if (global) {
      global.items = ordered;
    }

    await saveLists();

    setList({ ...list, items: [...ordered] }); // Create new array reference
  };

  const addItem = async () => {
    if (!list) return;
    const name = newItemName.trim();
    if (!name) return;

    const item = { name, done: false };
    const newItems = [item, ...list.items];

    // reorder so undone are first
    const ordered = [...newItems].sort(
      (a, b) => Number(a.done) - Number(b.done)
    );

    const global = getList(list.id);
    if (global) {
      global.items = ordered;
    }

    await saveLists();

    setList({ ...list, items: [...ordered] });
    setNewItemName("");
    // Focus back on input after a brief delay to ensure state updates
    setTimeout(() => {
      inputRef.current?.setFocus();
    }, 0);
  };

  const deleteItem = async (index: number) => {
    if (!list) return;
    const newItems = list.items.filter((_, i) => i !== index);
    const ordered = [...newItems].sort(
      (a, b) => Number(a.done) - Number(b.done)
    );
    const global = getList(list.id);
    if (global) {
      global.items = ordered;
    }
    await saveLists();
    setList({ ...list, items: [...ordered] });
  };

  return (
    <IonPage id="view-list-page">
      <IonHeader>
        <IonToolbar>
          <IonButton
            slot="start"
            fill="clear"
            onClick={() => history.push("/home")}
          >
            <IonIcon icon={arrowBackOutline} />
          </IonButton>
          <IonTitle>{list?.title}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {list ? (
          <div className="view-list-container">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addItem();
              }}
            >
              <IonItem>
                <IonInput
                  ref={inputRef}
                  value={newItemName}
                  placeholder="Add new item"
                  enterkeyhint="done"
                  onIonInput={(e: CustomEvent<InputChangeEventDetail>) =>
                    setNewItemName(e.detail?.value ?? "")
                  }
                />
              </IonItem>
            </form>

            <IonList>
              {(() => {
                const firstDoneIndex = list.items.findIndex((it) => it.done);
                return list.items.map((item, idx) => (
                  <div key={`${item.name}-${idx}`}>
                    {firstDoneIndex !== -1 && idx === firstDoneIndex && (
                      <IonItemDivider>
                        <IonLabel>Completed</IonLabel>
                      </IonItemDivider>
                    )}
                    <IonItem button onClick={() => toggleDone(idx)}>
                      <IonLabel className="ion-text-wrap">
                        <h2
                          style={{
                            textDecoration: item.done ? "line-through" : "none",
                          }}
                        >
                          {item.name}
                        </h2>
                      </IonLabel>
                      <IonButton
                        slot="end"
                        fill="clear"
                        onClick={(e: MouseEvent) => {
                          e.stopPropagation();
                          deleteItem(idx);
                        }}
                      >
                        <IonIcon icon={trashOutline} />
                      </IonButton>
                    </IonItem>
                  </div>
                ));
              })()}
            </IonList>
          </div>
        ) : null}
      </IonContent>
    </IonPage>
  );
}

export default ViewList;
