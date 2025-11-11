import { useState } from "react";
import type { MouseEvent, KeyboardEvent } from "react";
import type { InputChangeEventDetail } from "@ionic/core";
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
} from "@ionic/react";
import { trashOutline } from "ionicons/icons";
import { useParams } from "react-router";
import "./ViewList.css";

function ViewList() {
  const [list, setList] = useState<List>();
  const params = useParams<{ id: string }>();
  const [newItemName, setNewItemName] = useState("");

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

    setList({ ...list, items: ordered });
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

    setList({ ...list, items: ordered });
    setNewItemName("");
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
    setList({ ...list, items: ordered });
  };

  return (
    <IonPage id="view-list-page">
      <IonContent fullscreen>
        {list ? (
          <div className="view-list-container">
            <h1>{list.title}</h1>

            <IonItem>
              <IonInput
                value={newItemName}
                placeholder="Add new item"
                onIonChange={(e: CustomEvent<InputChangeEventDetail>) =>
                  setNewItemName(e.detail?.value ?? "")
                }
                onKeyDown={(e: KeyboardEvent<HTMLIonInputElement>) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem();
                  }
                }}
              />
              <IonButton onClick={() => addItem()}>Add</IonButton>
            </IonItem>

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
