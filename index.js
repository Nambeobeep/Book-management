// Kết nối Firebase cho trang quản lý sách
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  getAuth,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { firebaseConfig } from "./config.js";

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const getElement = (id) => document.getElementById(id);
const userEmailEl = getElement("userEmail");

const booksCol = collection(db, "books");

// Đọc sách từ Firestore -> localStorage -> app.js render
async function loadBooksFromFirestoreToLocal() {
  const snap = await getDocs(booksCol);
  const remoteBooks = [];

  snap.forEach((d) => {
    const data = d.data();
    // Bắt buộc phải có trường id (số) để app.js dùng
    if (typeof data.id === "number") {
      remoteBooks.push(data);
    }
  });

  const hasRemote = remoteBooks.length > 0;

  if (hasRemote) {
    localStorage.setItem("books", JSON.stringify(remoteBooks));
  }

  return hasRemote;
}

// Ghi toàn bộ sách từ localStorage lên Firestore (simple sync)
async function syncBooksLocalToFirestore() {
  const localBooks = JSON.parse(localStorage.getItem("books") || "[]");

  // Xoá tất cả document cũ
  const snap = await getDocs(booksCol);
  for (const d of snap.docs) {
    await deleteDoc(doc(db, "books", d.id));
  }

  // Ghi lại từ local
  for (const book of localBooks) {
    const { ...data } = book;
    await addDoc(booksCol, data);
  }
}

// Đăng xuất
window.logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("Lỗi khi đăng xuất!");
  }
};

// Override các hàm quản lý sách để sync với Firestore
const originalSaveBook = window.saveBook;
const originalUpdateBook = window.updateBook;
const originalDeleteBook = window.deleteBook;

if (typeof originalSaveBook === "function") {
  window.saveBook = async () => {
    await originalSaveBook();
    try {
      await syncBooksLocalToFirestore();
    } catch (e) {
      console.error("Lỗi sync sách lên Firestore sau khi thêm:", e);
    }
  };
}

if (typeof originalUpdateBook === "function") {
  window.updateBook = async () => {
    await originalUpdateBook();
    try {
      await syncBooksLocalToFirestore();
    } catch (e) {
      console.error("Lỗi sync sách lên Firestore sau khi sửa:", e);
    }
  };
}

if (typeof originalDeleteBook === "function") {
  window.deleteBook = async (id) => {
    await originalDeleteBook(id);
    try {
      await syncBooksLocalToFirestore();
    } catch (e) {
      console.error("Lỗi sync sách lên Firestore sau khi xoá:", e);
    }
  };
}

// Kiểm tra đăng nhập và load dữ liệu
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "auth-loginAndout.html";
    return;
  }

  if (userEmailEl) {
    userEmailEl.textContent = user.email;
  }

  // Ưu tiên dữ liệu từ Firestore, nếu chưa có thì dùng dữ liệu mẫu từ app.js rồi đẩy lên Firestore
  const hasRemote = await loadBooksFromFirestoreToLocal();

  if (typeof window.loadData === "function") {
    window.loadData(); // app.js sẽ tự đọc localStorage (books/customers/orders) và render
  }

  if (!hasRemote) {
    // Lần đầu: app.js đã tạo dữ liệu mẫu trong localStorage -> đẩy lên Firestore
    try {
      await syncBooksLocalToFirestore();
    } catch (e) {
      console.error("Lỗi sync sách mẫu lên Firestore:", e);
    }
  }
});
