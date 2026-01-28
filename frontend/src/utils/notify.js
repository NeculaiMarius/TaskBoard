import { toast } from 'react-toastify';
import ToastNotification from '../components/ToastNotification';

// Setări comune pentru a nu le repeta
const toastOptions = {
  position: "bottom-right", // Arată mai bine jos
  autoClose: 4000,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  className: "!bg-card !p-0 !min-h-0 !rounded-lg !shadow-xl !border !border-border", // Resetăm stilurile default
  bodyClassName: "!p-3 !m-0",
  icon: false, // Ascundem iconița default a librăriei
  closeButton: false // Ascundem butonul X default (putem face unul custom dacă vrem)
};

export const notify = {
  // 1. Când adaugi un task
  taskCreated: (title) => {
    toast(<ToastNotification 
      type="create" 
      title="Task Creat" 
      message={`"${title}" a fost adăugat în listă.`} 
    />, toastOptions);
  },

  // 2. Când ștergi un task
  taskDeleted: () => {
    toast(<ToastNotification 
      type="delete" 
      title="Task Șters" 
      message="Task-ul a fost eliminat definitiv." 
    />, toastOptions);
  },

  // 3. Când trimiți un task (assign)
  taskSent: (count) => {
    const text = count === 1 ? "unui utilizator" : `către ${count} utilizatori`;
    toast(<ToastNotification 
      type="send" 
      title="Task Trimis" 
      message={`Ai asignat acest task ${text}.`} 
    />, toastOptions);
  },

  // 4. Când adaugi un comentariu (NOU)
  commentAdded: () => {
    toast(<ToastNotification 
      type="create" 
      title="Comentariu Adăugat" 
      message="Mesajul tău a fost postat cu succes." 
    />, toastOptions);
  },

  // 5. Când ștergi un comentariu (NOU)
  commentDeleted: () => {
    toast(<ToastNotification 
      type="delete" 
      title="Comentariu Șters" 
      message="Mesajul a fost eliminat." 
    />, toastOptions);
  }
};