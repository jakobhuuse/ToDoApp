import { useState, useRef } from "react";
import type { InputChangeEventDetail } from "@ionic/core";
import {
  List,
  getLists,
  initializeLists,
  setLists as persistLists,
} from "../data/list";
import {
  IonContent,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  useIonViewWillEnter,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonFooter,
  IonToolbar,
} from "@ionic/react";
import { trashOutline } from "ionicons/icons";
import "./Home.css";

const Home: React.FC = () => {
  const [lists, setLists] = useState<List[]>([]);
  const [newListTitle, setNewListTitle] = useState("");
  const inputRef = useRef<HTMLIonInputElement>(null);

  useIonViewWillEnter(() => {
    initializeLists().then(() => {
      const lsts = getLists();
      setLists(lsts);
    });
  });

  const refresh = (e: CustomEvent) => {
    setTimeout(() => {
      e.detail.complete();
    }, 3000);
  };

  const addList = async () => {
    const title = newListTitle.trim();
    if (!title) return;
    await initializeLists(); // Ensure lists are loaded before adding
    const current = getLists();
    const maxId = current.length ? Math.max(...current.map((l) => l.id)) : -1;
    const newList: List = { title, items: [], id: maxId + 1 };
    const newLists = [...current, newList];
    await persistLists(newLists);
    setLists([...newLists]); // Create new array reference for React to detect change
    setNewListTitle("");
    // Focus back on input after a brief delay to ensure state updates
    setTimeout(() => {
      inputRef.current?.setFocus();
    }, 0);
  };

  return (
    <IonPage id="home-page">
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={refresh}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>

        <IonList>
          {lists.map((m) => (
            <IonItem key={m.id} routerLink={`/list/${m.id}`} detail={false}>
              <div slot="start" className="dot dot-unread"></div>
              <IonLabel className="ion-text-wrap">
                <h2>{m.title}</h2>
              </IonLabel>
              <IonButton
                slot="end"
                fill="clear"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const newLists = getLists().filter((l) => l.id !== m.id);
                  persistLists(newLists).then(() => setLists([...newLists]));
                }}
              >
                <IonIcon icon={trashOutline} />
              </IonButton>
            </IonItem>
          ))}
        </IonList>

        <IonFooter>
          <IonToolbar>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addList();
              }}
            >
              <IonItem>
                <IonInput
                  ref={inputRef}
                  value={newListTitle}
                  placeholder="New list title"
                  enterkeyhint="done"
                  onIonInput={(e: CustomEvent<InputChangeEventDetail>) =>
                    setNewListTitle(e.detail?.value ?? "")
                  }
                />
              </IonItem>
            </form>
          </IonToolbar>
        </IonFooter>
      </IonContent>
    </IonPage>
  );
};

export default Home;
