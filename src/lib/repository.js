import {collection, doc, getDocsFromServer, getDocFromServer, runTransaction,
  deleteDoc, updateDoc, serverTimestamp, setDoc} from 'firebase/firestore';
import {categoryIdFor, normalizeCategoryName, defaultCategoryNames, validateCategoryName} from './categories.js';
import {validate} from './tasks.js';
const decode = snapshot => ({...snapshot.data(), id: snapshot.id,
  createdAt: snapshot.data().createdAt?.toDate().toISOString() || '',
  updatedAt: snapshot.data().updatedAt?.toDate().toISOString() || ''});
export function createRepository(db, uid) {
  if (!uid) throw new Error('auth-required');
  const tasks = collection(db, 'users', uid, 'tasks');
  const categories = collection(db, 'users', uid, 'categories');
  return {
    async initializeCategories() {
      const refs = defaultCategoryNames.map(name => doc(categories, categoryIdFor(name)));
      await runTransaction(db, async transaction => {
        const snapshots = await Promise.all(refs.map(ref => transaction.get(ref)));
        snapshots.forEach((snapshot, index) => {
          const name = defaultCategoryNames[index];
          if (!snapshot.exists()) transaction.set(refs[index], {name,
            normalizedName: normalizeCategoryName(name), isDefault: true, createdAt: serverTimestamp()});
        });
      });
    },
    async listCategories() { return (await getDocsFromServer(categories)).docs.map(decode); },
    async listTasks() { return (await getDocsFromServer(tasks)).docs.map(decode); },
    async getTask(id) { const snapshot = await getDocFromServer(doc(tasks, id)); return snapshot.exists() ? decode(snapshot) : null; },
    async save(values, id) {
      if (Object.values(validate(values)).some(Boolean)) throw new Error('invalid-task');
      const data = {title: values.title.trim(), dueDate: values.dueDate,
        categoryId: values.categoryId, description: values.description.trim(), updatedAt: serverTimestamp()};
      const ref = id ? doc(tasks, id) : doc(tasks);
      if (id) {
        await runTransaction(db, async transaction => {
          if (!(await transaction.get(ref)).exists()) throw new Error('task-not-found');
          transaction.update(ref, data);
        });
      } else await setDoc(ref, {...data, isCompleted: false, createdAt: serverTimestamp()});
      return ref.id;
    },
    async remove(id) { await deleteDoc(doc(tasks, id)); },
    async toggle(id, completed) { await updateDoc(doc(tasks, id), {isCompleted: completed, updatedAt: serverTimestamp()}); },
    async addCategory(rawName) {
      if (validateCategoryName(rawName)) throw new Error('invalid-category');
      const name = rawName.trim();
      const ref = doc(categories, categoryIdFor(name));
      await runTransaction(db, async transaction => {
        if ((await transaction.get(ref)).exists()) throw new Error('duplicate-category');
        transaction.set(ref, {name, normalizedName: normalizeCategoryName(name),
          isDefault: false, createdAt: serverTimestamp()});
      });
      return ref.id;
    }
  };
}
