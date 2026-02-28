// Import Firebase
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { firebaseConfig } from "./config.js";

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Lấy DOM elements
const getElement = (id) => document.getElementById(id);
const loginForm = getElement("loginForm");
const registerForm = getElement("registerForm");

// Hiển thị thông báo
const showMessage = (text) => {
  const messageEl = getElement("message");
  messageEl.textContent = text;
};

// Đăng ký
window.register = async () => {
  const email = getElement("registerEmail").value.trim();
  const password = getElement("registerPassword").value;

  if (!email || !password) {
    showMessage("Vui lòng nhập đầy đủ!");
    return;
  }

  // Kiểm tra email phải có ký tự '@'
  if (email.indexOf("@") === -1) {
    showMessage("Email phải có ký tự '@'!");
    return;
  }

  // Kiểm tra password: ít nhất 6 ký tự, 1 chữ hoa, 1 chữ thường, 1 số
  if (password.length < 6) {
    showMessage("Mật khẩu phải có ít nhất 6 ký tự!");
    return;
  }
  
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  
  if (!hasUpperCase) {
    showMessage("Mật khẩu phải có ít nhất 1 ký tự viết hoa!");
    return;
  }
  
  if (!hasLowerCase) {
    showMessage("Mật khẩu phải có ít nhất 1 ký tự viết thường!");
    return;
  }
  
  if (!hasNumber) {
    showMessage("Mật khẩu phải có ít nhất 1 số!");
    return;
  }

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    showMessage("Đăng ký thành công!");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  } catch (error) {
    let errorMessage = "Đăng ký thất bại!";
    if (error.code === "auth/email-already-in-use") {
      errorMessage = "Email đã được sử dụng!";
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Email không hợp lệ!";
    } else if (error.code === "auth/weak-password") {
      errorMessage = "Mật khẩu quá yếu!";
    }
    showMessage(errorMessage);
  }
};

// Đăng nhập
window.login = async () => {
  const email = getElement("loginEmail").value.trim();
  const password = getElement("loginPassword").value;

  if (!email || !password) {
    showMessage("Vui lòng nhập đầy đủ!");
    return;
  }

  // Kiểm tra email phải có ký tự '@'
  if (email.indexOf("@") === -1) {
    showMessage("Email phải có ký tự '@'!");
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showMessage("Đăng nhập thành công!");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  } catch (error) {
    showMessage("Email hoặc mật khẩu không đúng!");
  }
};

// Chuyển đổi form
window.showRegister = () => {
  loginForm.style.display = "none";
  registerForm.style.display = "block";
};

window.showLogin = () => {
  registerForm.style.display = "none";
  loginForm.style.display = "block";
};

// Kiểm tra nếu đã đăng nhập thì chuyển sang index.html
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "index.html";
  }
});