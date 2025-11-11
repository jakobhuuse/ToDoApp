import { Item } from "./item";

export interface List {
  title: string;
  items: Item[];
  id: number;
}

const lists: List[] = [
  {
    title: 'Personal',
    items: [
      { name: 'Buy groceries', done: false },
      { name: 'Walk the dog', done: true },
      { name: 'Read a book', done: false }
    ],
    id: 0
  },
  {
    title: 'Work',
    items: [
      { name: 'Finish report', done: false },
      { name: 'Email client', done: true },
      { name: 'Prepare presentation', done: false }
    ],
    id: 1
  }
];

export const getLists = () => lists;

export const getList = (id: number) => lists.find(m => m.id === id);
