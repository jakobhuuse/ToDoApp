import { IonItem, IonLabel } from "@ionic/react";
import { List } from "../data/list";
import "./ListListItem.css";

interface ListListItemProps {
  list: List;
}

const listListItem: React.FC<ListListItemProps> = ({ list }) => {
  return (
    <IonItem
      id="list-list-item"
      routerLink={`/list/${list.id}`}
      detail={false}
    >
      <div slot="start" className="dot dot-unread"></div>
      <IonLabel className="ion-text-wrap">
        <h2>
          {list.title}
        </h2>
      </IonLabel>
    </IonItem>
  );
};

export default listListItem;
