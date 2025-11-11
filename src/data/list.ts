import { Item } from "./item";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";

export interface List {
  title: string;
  items: Item[];
  id: number;
}

const defaultLists: List[] = [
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

const FILE_NAME = 'todolists.json';

const loadLists = async (): Promise<List[]> => {
  try {
    const result = await Filesystem.readFile({
      path: FILE_NAME,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
    });
    return JSON.parse(result.data as string);
  } catch {
    console.log('Lists file not found, using defaults');
    return defaultLists;
  }
};

let lists: List[] = defaultLists;
let listsLoaded = false;

const ensureLoaded = async () => {
  if (!listsLoaded) {
    lists = await loadLists();
    listsLoaded = true;
  }
};

export const getLists = () => lists;

export const getList = (id: number) => lists.find(m => m.id === id);

export const saveLists = async () => {
  try {
    await Filesystem.writeFile({
      path: FILE_NAME,
      directory: Directory.Documents,
      data: JSON.stringify(lists, null, 2),
      encoding: Encoding.UTF8,
    });
    console.log('Lists saved to file');
  } catch (error) {
    console.error('Failed to save lists to file:', error);
  }
};

export const setLists = async (newLists: List[]) => {
  lists = newLists;
  await saveLists();
};

export const initializeLists = async () => {
  await ensureLoaded();
};
