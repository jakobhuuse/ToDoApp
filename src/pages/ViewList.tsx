import { useState } from "react";
import { List, getList, saveLists, initializeLists } from "../data/list";
import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  useIonViewWillEnter,
} from "@ionic/react";
import { useParams } from "react-router";
import "./ViewList.css";

function ViewList() {
  const [list, setList] = useState<List>();
  const params = useParams<{ id: string }>();

  useIonViewWillEnter(() => {
    initializeLists().then(() => {
      const lst = getList(parseInt(params.id, 10));
      if (lst) {
        const ordered = [...lst.items].sort(
          (a, b) => Number(a.done) - Number(b.done)
        );
        lst.items = ordered;
        setList({ ...lst });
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

  return (
    <IonPage id="view-list-page">
      <IonContent fullscreen>
        {list ? (
          <div className="view-list-container">
            <h1>{list.title}</h1>

            <IonList>
              {list.items.map((item, idx) => (
                <IonItem
                  key={`${item.name}-${idx}`}
                  button
                  onClick={() => toggleDone(idx)}
                >
                  <IonLabel className="ion-text-wrap">
                    <h2
                      style={{
                        textDecoration: item.done ? "line-through" : "none",
                      }}
                    >
                      {item.name}
                    </h2>
                  </IonLabel>
                </IonItem>
              ))}
            </IonList>
          </div>
        ) : null}
      </IonContent>
    </IonPage>
  );
}

export default ViewList;
