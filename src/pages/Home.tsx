import ListListItem from "../components/ListListItem";
import { useState } from "react";
import { List, getLists, initializeLists } from "../data/list";
import {
  IonContent,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  useIonViewWillEnter,
} from "@ionic/react";
import "./Home.css";

const Home: React.FC = () => {
  const [lists, setLists] = useState<List[]>([]);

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

  return (
    <IonPage id="home-page">
      <IonContent fullscreen>
        <IonRefresher slot="fixed" onIonRefresh={refresh}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>

        <IonList>
          {lists.map((m) => (
            <ListListItem key={m.id} list={m} />
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Home;
