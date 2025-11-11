import { useState } from "react";
import type { KeyboardEvent } from "react";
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
    const current = getLists();
    const maxId = current.length ? Math.max(...current.map((l) => l.id)) : -1;
    const newList: List = { title, items: [], id: maxId + 1 };
    const newLists = [...current, newList];
    await persistLists(newLists);
    setLists(newLists);
    setNewListTitle("");
  };

  return (
    <IonPage id="home-page">
      <IonContent fullscreen>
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
                  e.stopPropagation();
                  // delete list
                  const newLists = getLists().filter((l) => l.id !== m.id);
                  persistLists(newLists).then(() => setLists(newLists));
                }}
              >
                <IonIcon icon={trashOutline} />
              </IonButton>
            </IonItem>
          ))}
        </IonList>

        <IonFooter>
          <IonToolbar>
            <IonItem>
              <IonInput
                value={newListTitle}
                placeholder="New list title"
                onIonChange={(e: CustomEvent<InputChangeEventDetail>) =>
                  setNewListTitle(e.detail?.value ?? "")
                }
                onKeyDown={(e: KeyboardEvent<HTMLIonInputElement>) => {
                  if ((e as KeyboardEvent).key === "Enter") {
                    e.preventDefault();
                    addList();
                  }
                }}
              />
              <IonButton onClick={() => addList()}>Create list</IonButton>
            </IonItem>
          </IonToolbar>
        </IonFooter>
      </IonContent>
    </IonPage>
  );
};

export default Home;
