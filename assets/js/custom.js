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
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
