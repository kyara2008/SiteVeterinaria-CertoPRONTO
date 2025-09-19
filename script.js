// script.js - lógica do front-end + integração com Firebase (Firestore compat)
// 1) Cole seu firebaseConfig (objeto) dentro da variável `firebaseConfig` abaixo.
// 2) Certifique-se de ter incluído os scripts do Firebase em index.html (já deixei no topo do index.html).
// 3) O código salva um documento na coleção "appointments" do Firestore.

// ====== CONFIGURE AQUI ======
const firebaseConfig = {
  apiKey: "AIzaSyC2QfJjFelDtjANvSLP6A7OkLgM0hTSk-g",
  authDomain: "clinicaveterinaria-8c752.firebaseapp.com",
  projectId: "clinicaveterinaria-8c752",
  storageBucket: "clinicaveterinaria-8c752.firebasestorage.app",
  messagingSenderId: "748814907975",
  appId: "1:748814907975:web:dd6bead724db5f08074f62"
};

// função para inicializar firebase se o usuário tiver fornecido config
function tryInitFirebase() {
  try {
    // validação mínima do objeto
    if (!firebaseConfig || !firebaseConfig.projectId) {
      console.warn("Firebase não configurado (cole firebaseConfig em script.js).");
      return null;
    }

    // Inicializa Firebase (compat)
    firebase.initializeApp(firebaseConfig);

    // Inicializa Firestore (compat)
    const db = firebase.firestore();
    console.log("Firebase inicializado:", firebaseConfig.projectId);
    return db;
  } catch (err) {
    console.error("Erro ao inicializar Firebase:", err);
    return null;
  }
}

const db = tryInitFirebase();

// -------- Form handling --------
document.addEventListener("DOMContentLoaded", () => {
  // Atualiza ano no rodapé
  document.getElementById("year").textContent = new Date().getFullYear();

  const form = document.getElementById("appointmentForm");
  const msgEl = document.getElementById("formMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msgEl.textContent = "";

    // coleta os dados do formulário
    const data = {
      ownerName: form.ownerName.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      petName: form.petName.value.trim(),
      petType: form.petType.value,
      date: form.date.value,
      service: form.service.value,
      createdAt: new Date().toISOString()
    };

    // validação simples
    if (!data.ownerName || !data.phone || !data.petName || !data.date) {
      msgEl.style.color = "crimson";
      msgEl.textContent = "Por favor, preencha os campos obrigatórios.";
      return;
    }

    // Se Firestore estiver configurado, salva lá; caso contrário, apenas simula sucesso localmente
    if (db) {
      try {
        await db.collection("appointments").add(data);
        msgEl.style.color = "";
        msgEl.textContent = "Agendamento enviado com sucesso! Entraremos em contato.";
        form.reset();
      } catch (err) {
        console.error(err);
        msgEl.style.color = "crimson";
        msgEl.textContent = "Falha ao enviar. Tente novamente mais tarde.";
      }
    } else {
      // fallback local — exibe no console e mostra mensagem
      console.log("DB não configurado. Dados do agendamento:", data);
      msgEl.style.color = "";
      msgEl.textContent = "Agendamento recebido (modo local). Cole seu firebaseConfig para salvar no Firestore.";
      form.reset();
    }
  });
});
