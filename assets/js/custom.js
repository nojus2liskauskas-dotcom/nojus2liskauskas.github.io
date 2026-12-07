/* =========================================================
   11 LD – JavaScript formos (assets/js/custom.js)
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('ld11-form');
  if (!form) return; // forma yra tik contact.html puslapyje

  const submitBtn = document.getElementById('ld11-submit');
  const clearBtn = document.getElementById('ld11-clear');
  const resultBox = document.getElementById('ld11-result');

  // Formos laukai (id -> etiketė rezultatų išvedimui)
  const fields = {
    vardas: 'Vardas',
    pavarde: 'Pavardė',
    email: 'El. paštas',
    telefonas: 'Tel. numeris',
    adresas: 'Adresas',
    q1: '1 klausimas (dizainas)',
    q2: '2 klausimas (informacijos aiškumas)',
    q3: '3 klausimas (naudojimo patogumas)'
  };
  const ratingIds = ['q1', 'q2', 'q3'];

  // Laukai, kuriuos vartotojas jau lietė – klaidas rodome tik jiems
  const touched = new Set();

  /* ---------- Validacijos taisyklės (papildoma 1 užd.) ---------- */
  const lettersOnly = /^[A-Za-zÀ-žĄČĘĖĮŠŲŪŽąčęėįšųūž]+([ -][A-Za-zÀ-žĄČĘĖĮŠŲŪŽąčęėįšųūž]+)*$/;
  // Leidžiami tik raidės, skaičiai ir . _ % + - (vardo dalyje),
  // domene – raidės, skaičiai, taškai ir brūkšneliai, pabaigoje bent 2 raidės (pvz. .lt)
  const emailFormat = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

  function validate(id, value) {
    value = value.trim();
    if (value === '') return 'Šis laukas yra privalomas.';

    switch (id) {
      case 'vardas':
      case 'pavarde':
        return lettersOnly.test(value) ? '' : 'Galima naudoti tik raides.';
      case 'email':
        return emailFormat.test(value) ? '' : 'Neteisingas el. pašto formatas (pvz. vardas@mail.lt).';
      case 'telefonas':
        return /^\+370 6\d{2} \d{5}$/.test(value) ? '' : 'Numeris turi būti formatu +370 6xx xxxxx.';
      case 'q1':
      case 'q2':
      case 'q3': {
        const n = Number(value);
        return Number.isInteger(n) && n >= 1 && n <= 10 ? '' : 'Įvertinimas turi būti sveikas skaičius nuo 1 iki 10.';
      }
      default:
        return '';
    }
  }

  // Parodo / paslepia klaidą po lauku ir raudoną rėmelį
  function showError(id, message) {
    const input = document.getElementById(id);
    const errorBox = document.getElementById(id + '-error');
    const show = touched.has(id) && message !== '';
    input.classList.toggle('is-invalid', show);
    input.classList.toggle('is-valid', touched.has(id) && message === '');
    errorBox.textContent = show ? message : '';
  }

  /* ---------- „Siųsti“ mygtuko būsena (privaloma 6 užd.) ---------- */
  function updateSubmitState() {
    let allValid = true;
    for (const id in fields) {
      const value = document.getElementById(id).value;
      if (validate(id, value) !== '') allValid = false;
    }
    submitBtn.disabled = !allValid;
  }

  /* ---------- Telefono formatavimas realiu laiku (papildoma 2 užd.) ---------- */
  function formatPhone(raw) {
    let digits = raw.replace(/\D/g, '');          // paliekame tik skaitmenis
    if (digits.startsWith('370')) digits = digits.slice(3);
    else if (digits.startsWith('8')) digits = digits.slice(1); // 86... -> 6...
    digits = digits.slice(0, 8);                  // ribojame ilgį: 6xx xxxxx

    if (digits === '') return '';
    let result = '+370 ' + digits.slice(0, 3);
    if (digits.length > 3) result += ' ' + digits.slice(3);
    return result;
  }

  const phoneInput = document.getElementById('telefonas');
  phoneInput.setAttribute('maxlength', '14'); // "+370 6xx xxxxx" = 14 simbolių
  phoneInput.addEventListener('keydown', function (e) {
    // Leidžiame tik skaitmenis ir valdymo klavišus
    const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
    if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
    if (!/^\d$/.test(e.key)) e.preventDefault();
  });

  /* ---------- Realaus laiko tikrinimas kiekvienam laukui ---------- */
  Object.keys(fields).forEach(function (id) {
    const input = document.getElementById(id);

    input.addEventListener('input', function () {
      if (id === 'telefonas') input.value = formatPhone(input.value);
      touched.add(id);
      showError(id, validate(id, input.value));
      updateSubmitState();
    });

    input.addEventListener('blur', function () {
      touched.add(id);
      showError(id, validate(id, input.value));
    });
  });

  /* ---------- Formos pateikimas (privaloma 4–5 užd.) ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault(); // a. puslapis neperkraunamas

    // b. surenkame visas reikšmes į JavaScript objektą
    const formData = {};
    for (const id in fields) {
      const value = document.getElementById(id).value.trim();
      formData[id] = ratingIds.includes(id) ? Number(value) : value;
    }

    // c. išvedame objektą į naršyklės konsolę
    console.log('Formos duomenys:', formData);

    // 5. trijų įvertinimų vidurkis
    const average = (formData.q1 + formData.q2 + formData.q3) / 3;

    // d. pavaizduojame duomenis po forma
    resultBox.innerHTML = '';
    const title = document.createElement('h4');
    title.textContent = 'Pateikti duomenys';
    resultBox.appendChild(title);

    for (const id in fields) {
      const line = document.createElement('p');
      const label = document.createElement('strong');
      label.textContent = fields[id] + ': ';
      line.appendChild(label);
      line.appendChild(document.createTextNode(formData[id]));
      resultBox.appendChild(line);
    }

    const avgLine = document.createElement('p');
    avgLine.className = 'ld11-average';
    avgLine.textContent = formData.vardas + ' ' + formData.pavarde + ': ' + average.toFixed(1);
    resultBox.appendChild(avgLine);

    resultBox.hidden = false;
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- „Išvalyti“ mygtukas (papildoma 3 užd.) ---------- */
  clearBtn.addEventListener('click', function () {
    form.reset();                 // išvalomi visi laukai
    touched.clear();
    Object.keys(fields).forEach(function (id) {
      const input = document.getElementById(id);
      input.classList.remove('is-invalid', 'is-valid');
      document.getElementById(id + '-error').textContent = '';
    });
    resultBox.innerHTML = '';     // išvalomi rezultatai ir vidurkis
    resultBox.hidden = true;
    submitBtn.disabled = true;    // forma grąžinama į pradinę būseną
  });

  updateSubmitState();
});


/* =========================================================
   12 LD – Kompetencijų pažangos modulis (skills.html)
   ========================================================= */

// Pradinė įgūdžių būsena (6–8 įgūdžiai, 20–80 XP, iš viso >= 300 XP)
const DEFAULT_SKILLS = [
  { id: 1, name: 'HTML ir CSS',               status: 'Atlikta',    xp: 40 },
  { id: 2, name: 'Git ir GitHub',             status: 'Atlikta',    xp: 30 },
  { id: 3, name: 'JavaScript',                status: 'Mokomasi',   xp: 60 },
  { id: 4, name: 'Python',                    status: 'Mokomasi',   xp: 70 },
  { id: 5, name: 'Oracle SQL',                status: 'Planuojama', xp: 50 },
  { id: 6, name: 'Duomenų analizė (Pandas)',  status: 'Planuojama', xp: 60 },
  { id: 7, name: 'Mašininis mokymasis',       status: 'Planuojama', xp: 80 }
]; // iš viso: 390 XP

const STATUSES = ['Planuojama', 'Mokomasi', 'Atlikta'];

// Lygių ir rangų lentelė
const LEVELS = [
  { level: 1, min: 0,   rank: 'Pradedantysis' },
  { level: 2, min: 50,  rank: 'Praktikantas' },
  { level: 3, min: 150, rank: 'Specialistas' },
  { level: 4, min: 300, rank: 'Profesionalas' }
];

// Pasiekimai (papildoma užduotis)
const ACHIEVEMENTS = [
  { id: 'atradejas', icon: 'bi-compass',  title: 'Įgūdžių atradėjas', desc: 'Atlikite bent 1 įgūdį.' },
  { id: 'meistras',  icon: 'bi-tools',    title: 'Įgūdžių meistras',  desc: 'Atlikite bent 4 įgūdžius.' },
  { id: 'ekspertas', icon: 'bi-trophy',   title: 'Įgūdžių ekspertas', desc: 'Pasiekite 4 lygį.' }
];

const STORAGE_KEY = 'ld12-skills';
let skills = [];

/* ---------- Vietinė saugykla (papildoma 1 užd.) ---------- */
function loadSkills() {
  // Pradedame nuo pradinės būsenos kopijos
  const result = DEFAULT_SKILLS.map(function (s) { return Object.assign({}, s); });
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      result.forEach(function (skill) {
        if (STATUSES.includes(saved[skill.id])) skill.status = saved[skill.id];
      });
    }
  } catch (e) {
    // jei saugykla nepasiekiama ar sugadinta – lieka pradinė būsena
  }
  return result;
}

function saveSkills() {
  const data = {};
  skills.forEach(function (s) { data[s.id] = s.status; });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) { /* saugykla nepasiekiama */ }
}

/* ---------- 1 funkcija: įgūdžių kortelių atvaizdavimas ---------- */
function renderBoard() {
  const board = document.getElementById('ld12-board');
  board.innerHTML = '';

  STATUSES.forEach(function (status) {
    const column = document.createElement('div');
    column.className = 'col-lg-4';

    const box = document.createElement('div');
    box.className = 'ld12-column ld12-column-' + status.toLowerCase();

    const items = skills.filter(function (s) { return s.status === status; });
    const title = document.createElement('h5');
    title.textContent = status + ' (' + items.length + ')';
    box.appendChild(title);

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ld12-empty';
      empty.textContent = 'Šioje kategorijoje įgūdžių nėra.';
      box.appendChild(empty);
    }

    items.forEach(function (skill) {
      const card = document.createElement('div');
      card.className = 'ld12-card';

      const name = document.createElement('p');
      name.className = 'ld12-card-name';
      name.textContent = skill.name;

      const xp = document.createElement('span');
      xp.className = 'ld12-card-xp';
      xp.textContent = skill.xp + ' XP';

      // Būsenos keitimas (3 užd.)
      const select = document.createElement('select');
      select.className = 'ld12-select';
      select.setAttribute('aria-label', 'Keisti įgūdžio „' + skill.name + '“ būseną');
      STATUSES.forEach(function (st) {
        const option = document.createElement('option');
        option.value = st;
        option.textContent = st;
        option.selected = st === skill.status;
        select.appendChild(option);
      });
      select.addEventListener('change', function () {
        changeStatus(skill.id, select.value);
      });

      card.appendChild(name);
      card.appendChild(xp);
      card.appendChild(select);
      box.appendChild(card);
    });

    column.appendChild(box);
    board.appendChild(column);
  });
}

/* ---------- 2 funkcija: XP, lygio ir rango apskaičiavimas ---------- */
function calculateProgress() {
  // XP skaičiuojami tik „Atlikta“ būsenos įgūdžiams
  const totalXp = skills
    .filter(function (s) { return s.status === 'Atlikta'; })
    .reduce(function (sum, s) { return sum + s.xp; }, 0);

  let current = LEVELS[0];
  LEVELS.forEach(function (l) { if (totalXp >= l.min) current = l; });
  const next = LEVELS.find(function (l) { return l.level === current.level + 1; });

  // Progresas nuo einamojo lygio pradžios iki kito lygio ribos
  let percent = 100;
  if (next) {
    percent = Math.round(((totalXp - current.min) / (next.min - current.min)) * 100);
  }

  return { xp: totalXp, level: current.level, rank: current.rank, next: next, percent: percent };
}

/* ---------- 3 funkcija: profilio ir progreso juostos atnaujinimas ---------- */
function updateProgressInfo(progress) {
  document.getElementById('ld12-xp').textContent = progress.xp;
  document.getElementById('ld12-level').textContent = progress.level + ' lygis';
  document.getElementById('ld12-rank').textContent = progress.rank;

  document.getElementById('ld12-progress-fill').style.width = progress.percent + '%';
  document.getElementById('ld12-progress').setAttribute('aria-valuenow', progress.percent);

  const text = document.getElementById('ld12-progress-text');
  if (progress.next) {
    text.textContent = progress.percent + '% iki ' + progress.next.level + ' lygio (' +
      progress.xp + ' / ' + progress.next.min + ' XP)';
  } else {
    text.textContent = '100% – pasiektas aukščiausias lygis!';
  }
}

/* ---------- 4 funkcija: statistika ---------- */
function updateStats() {
  const total = skills.length;
  const done = skills.filter(function (s) { return s.status === 'Atlikta'; }).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById('ld12-total').textContent = total;
  document.getElementById('ld12-done').textContent = done;
  document.getElementById('ld12-percent').textContent = percent + '%';
  return done;
}

/* ---------- 5 funkcija: ikonėlė pagal lygį (if / else) ---------- */
function updateAvatar(level) {
  const avatar = document.getElementById('ld12-avatar');
  let src;
  if (level === 4) {
    src = 'assets/img/avatar-lygis-4.svg';
  } else if (level === 3) {
    src = 'assets/img/avatar-lygis-3.svg';
  } else if (level === 2) {
    src = 'assets/img/avatar-lygis-2.svg';
  } else {
    src = 'assets/img/avatar-lygis-1.svg';
  }
  if (avatar.getAttribute('src') !== src) {
    avatar.setAttribute('src', src);
    avatar.alt = 'Vartotojo ikonėlė (' + level + ' lygis)';
  }
}

/* ---------- 6 funkcija: pasiekimai (papildoma 2 užd.) ---------- */
function updateAchievements(doneCount, level) {
  const container = document.getElementById('ld12-achievements');
  container.innerHTML = '';

  ACHIEVEMENTS.forEach(function (a) {
    let unlocked = false;
    if (a.id === 'atradejas') unlocked = doneCount >= 1;
    else if (a.id === 'meistras') unlocked = doneCount >= 4;
    else if (a.id === 'ekspertas') unlocked = level >= 4;

    const col = document.createElement('div');
    col.className = 'col-md-4';
    const card = document.createElement('div');
    card.className = 'ld12-achievement ' + (unlocked ? 'is-unlocked' : 'is-locked');

    const icon = document.createElement('i');
    icon.className = 'bi ' + (unlocked ? a.icon : 'bi-lock-fill');

    const body = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'ld12-achievement-title';
    title.textContent = a.title;
    const desc = document.createElement('p');
    desc.className = 'ld12-achievement-desc';
    desc.textContent = unlocked ? 'Atrakinta!' : a.desc;

    body.appendChild(title);
    body.appendChild(desc);
    card.appendChild(icon);
    card.appendChild(body);
    col.appendChild(card);
    container.appendChild(col);
  });
}

/* ---------- Būsenos keitimas ir viso modulio atnaujinimas ---------- */
function changeStatus(id, newStatus) {
  const skill = skills.find(function (s) { return s.id === id; });
  if (!skill || !STATUSES.includes(newStatus)) return;
  skill.status = newStatus;
  saveSkills();
  updateModule();
}

function updateModule() {
  renderBoard();
  const progress = calculateProgress();
  updateProgressInfo(progress);
  const doneCount = updateStats();
  updateAvatar(progress.level);
  updateAchievements(doneCount, progress.level);
}

document.addEventListener('DOMContentLoaded', function () {
  if (!document.getElementById('ld12-board')) return; // modulis tik skills.html

  skills = loadSkills();
  updateModule();

  document.getElementById('ld12-reset').addEventListener('click', function () {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignoruojame */ }
    skills = loadSkills();
    updateModule();
  });
});
