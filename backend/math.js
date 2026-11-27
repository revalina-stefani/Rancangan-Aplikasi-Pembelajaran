function response(status, errorCode, feedback, hint, nextStep, encouragement) {
  return { status, errorCode, feedback, hint, nextStep, encouragement };
}

function largestSquareFactor(value) {
  let factor = 1;
  for (let candidate = 2; candidate * candidate <= value; candidate += 1) {
    const square = candidate * candidate;
    if (value % square === 0) factor = square;
  }
  return factor;
}

function isPerfectSquare(value) {
  return Number.isInteger(Math.sqrt(value));
}

function showsSimplifiedRadical(text, value) {
  const match = text.match(
    new RegExp(
      `(?:√\\s*${value}|sqrt\\s*\\(?\\s*${value}\\)?)\\s*=\\s*(?:(\\d+)\\s*\\*?\\s*)?(?:√|sqrt\\s*\\(?\\s*)(\\d+)\\)?`,
      "i"
    )
  );
  if (!match) return false;

  const coefficient = Number(match[1] || 1);
  const radicand = Number(match[2]);
  return coefficient * coefficient * radicand === value &&
    largestSquareFactor(radicand) === 1;
}

function isCorrectRadicalProductChain(answer, target) {
  const terms = answer
    .replace(/\s+/g, "")
    .replace(/sqrt/gi, "√")
    .replace(/[x*]/gi, "×")
    .split("=");
  if (terms.length !== 4) return false;

  const original = terms[0].match(/^√\(?(\d+)\)?$/);
  const factorization = terms[1].match(/^√\((\d+)×(\d+)\)$/);
  const product = terms[2].match(/^√\(?(\d+)\)?×√\(?(\d+)\)?$/);
  const simplified = terms[3].match(/^(?:(\d+)\*?)?√\(?(\d+)\)?$/);
  if (!original || !factorization || !product || !simplified ||
      Number(original[1]) !== target) return false;

  const firstFactor = Number(factorization[1]);
  const secondFactor = Number(factorization[2]);
  const productFactors = [Number(product[1]), Number(product[2])];
  const squareFactor = largestSquareFactor(target);
  const remainingFactor = target / squareFactor;
  const coefficient = Number(simplified[1] || 1);
  const finalRadicand = Number(simplified[2]);

  return firstFactor * secondFactor === target &&
    productFactors[0] * productFactors[1] === target &&
    productFactors.includes(squareFactor) &&
    productFactors.includes(remainingFactor) &&
    ((firstFactor === productFactors[0] && secondFactor === productFactors[1]) ||
      (firstFactor === productFactors[1] && secondFactor === productFactors[0])) &&
    coefficient * coefficient * finalRadicand === target &&
    coefficient * coefficient === squareFactor &&
    finalRadicand === remainingFactor;
}

export function checkSquareFactorAnswer(question, studentAnswer) {
  if (!/faktor kuadrat sempurna terbesar/i.test(question)) return null;
  if (/(?:√|sqrt\s*\(?\s*\d)|sederhanakan|perkalian akar/i.test(question)) return null;
  const numbers = question.match(/\d+/g);
  if (!numbers?.length) return null;

  const target = Number(numbers[numbers.length - 1]);
  const answer = Number(studentAnswer.trim().replace(",", "."));
  if (!Number.isSafeInteger(target) || target < 1 || target > 1_000_000 ||
      !Number.isFinite(answer)) return null;

  const correctFactor = largestSquareFactor(target);
  if (answer === correctFactor) {
    return response(
      "correct",
      null,
      "Benar! Kamu memilih faktor kuadrat sempurna yang terbesar.",
      "",
      "Gunakan faktor itu untuk melanjutkan penyederhanaan.",
      "Bagus, kamu sudah membandingkan faktor-faktornya."
    );
  }

  if (Number.isInteger(answer) && answer > 1 && target % answer === 0 && isPerfectSquare(answer)) {
    return response(
      "partial",
      "M1",
      "Faktor itu memang kuadrat sempurna, tetapi masih ada faktor kuadrat yang lebih besar.",
      "Periksa kuadrat sempurna lain yang membagi bilangan tersebut.",
      "Pilih faktor kuadrat terbesar, bukan hanya faktor yang cocok.",
      "Langkahmu sudah mengarah dengan benar."
    );
  }

  return response(
    "incorrect",
    "M1",
    "Bilangan itu belum menjadi faktor kuadrat sempurna terbesar.",
    "Cari bilangan kuadrat seperti 4, 9, 16, 25, atau 36 yang membagi bilangan pada soal.",
    "Bandingkan semua faktor kuadrat yang cocok.",
    "Terus mencoba, kamu pasti bisa."
  );
}

function incorrectRadicalProductResponse() {
  return response(
    "incorrect",
    "M2",
    "Jawabanmu belum tepat. Periksa kembali perkalian faktor dan penyederhanaan akarnya.",
    "Pastikan faktor di dalam akar jika dikalikan menghasilkan bilangan semula.",
    "Tuliskan akar sebagai perkalian dua akar, lalu sederhanakan faktor kuadratnya.",
    "Periksa kembali langkahmu, kamu bisa memperbaikinya."
  );
}

export function checkRadicalAnswer(question, studentAnswer) {
  const radicalMatches = [...question.matchAll(/(?:√|sqrt\s*\(?\s*)(\d+)\)?/gi)];
  if (radicalMatches.length >= 2 && /perbedaan|manakah.*bilangan bulat/i.test(question)) {
    const first = Number(radicalMatches[0][1]);
    const second = Number(radicalMatches[1][1]);
    const perfect = isPerfectSquare(first) ? first : second;
    const nonPerfect = perfect === first ? second : first;
    const perfectRoot = Math.sqrt(perfect);
    const text = studentAnswer.toLowerCase();
    const identifiesPerfect = new RegExp(
      `(?:√\\s*${perfect}|${perfect})[\\s\\S]{0,30}(?:${perfectRoot}|bilangan\\s*bulat|bulat)|(?:${perfectRoot}|bilangan\\s*bulat|bulat)[\\s\\S]{0,30}(?:√\\s*${perfect}|${perfect})`
    ).test(text);
    const identifiesNonPerfect = new RegExp(
      `(?:√\\s*${nonPerfect}|${nonPerfect})[\\s\\S]{0,30}(?:bukan|tidak|non|bentuk\\s*akar)|(?:bukan|tidak|non|bentuk\\s*akar)[\\s\\S]{0,30}(?:√\\s*${nonPerfect}|${nonPerfect})`
    ).test(text);
    const simplifiesNonPerfect = showsSimplifiedRadical(text, nonPerfect);

    if (identifiesPerfect && (identifiesNonPerfect || simplifiesNonPerfect)) {
      return response(
        "correct",
        null,
        "Benar! Kamu sudah membedakan akar yang hasilnya bulat dan yang tetap berbentuk akar.",
        "",
        "Gunakan bilangan kuadrat di sekitar akar untuk memperkirakan nilainya.",
        "Bagus, kamu memeriksa kedua bilangan dengan cermat."
      );
    }
    return response(
      identifiesPerfect || identifiesNonPerfect || simplifiesNonPerfect ? "partial" : "incorrect",
      "M2",
      identifiesPerfect || identifiesNonPerfect || simplifiesNonPerfect
        ? "Satu bagian jawabanmu sudah tepat. Periksa juga bilangan yang lain."
        : "Periksa apakah setiap bilangan di dalam akar merupakan kuadrat sempurna.",
      `Bandingkan ${perfect} dengan kuadrat ${perfectRoot} dan kuadrat bilangan bulat berikutnya.`,
      "Tentukan mana yang menghasilkan bilangan bulat dan mana yang tidak.",
      "Coba periksa satu akar pada satu waktu."
    );
  }

  const radicalMatch = radicalMatches[0];
  const storyAreaMatch = !radicalMatch && /luas/i.test(question) && /sisi/i.test(question)
    ? question.match(/\bluas\b[^0-9]{0,40}(\d+)/i)
    : null;
  const targetMatch = radicalMatch ?? storyAreaMatch;
  if (!targetMatch) return null;

  const target = Number(targetMatch[1]);
  if (!Number.isSafeInteger(target) || target < 1 || target > 1_000_000) return null;

  const answerText = studentAnswer.trim()
    .replace(/\s+/g, "")
    .replace(/(?:mm|cm|km|m)$/i, "");
  const expectsProduct = /perkalian\s+akar/i.test(question);
  const isSqrt20ProductQuestion = expectsProduct && target === 20;
  if (expectsProduct && isCorrectRadicalProductChain(answerText, target)) {
    return response(
      "correct",
      null,
      "Benar! Langkah-langkahmu setara dan menggunakan faktor kuadrat terbesar.",
      "",
      "Kamu sudah menuliskan perkalian akar dan menyederhanakannya dengan tepat.",
      "Bagus, setiap langkahmu saling terhubung."
    );
  }

  if (expectsProduct && /[×x*]/i.test(answerText)) {
    const rightSide = answerText.split("=").pop() || answerText;
    const factors = [...rightSide.matchAll(/(?:√|sqrt\s*\(?\s*)(\d+)\)?/gi)]
      .map((match) => Number(match[1]));
    if (factors.length === 2) {
      if (factors[0] * factors[1] !== target) {
        return response(
          "incorrect",
          "M2",
          "Perkalian di dalam akar belum setara dengan bilangan semula.",
          "Kalikan kedua bilangan di dalam akar untuk memeriksa hasilnya.",
          "Pastikan hasil perkalian faktor sama dengan bilangan di dalam akar.",
          "Periksa kembali pasangan faktor yang kamu pilih."
        );
      }
      if (factors.includes(largestSquareFactor(target))) {
        return response(
          "correct",
          null,
          "Benar! Kamu menuliskan akar sebagai perkalian dengan faktor kuadrat terbesar.",
          "",
          "Gunakan akar dari faktor kuadrat untuk melanjutkan penyederhanaan.",
          "Bagus, kamu memilih faktor yang paling membantu."
        );
      }
      return response(
        "partial",
        "M1",
        "Faktormu menghasilkan bilangan yang sama, tetapi belum memakai faktor kuadrat sempurna terbesar.",
        "Cari faktor kuadrat sempurna terbesar yang membagi bilangan di dalam akar.",
        "Ganti salah satu faktor dengan faktor kuadrat yang lebih besar.",
        "Langkahmu sudah benar; sekarang pilih faktor yang paling besar."
      );
    }
  }
  const numericAnswer = Number(answerText.replace(",", "."));
  if (Number.isFinite(numericAnswer)) {
    const root = Math.sqrt(target);
    if (Number.isInteger(root)) {
      return numericAnswer === root
        ? response(
          "correct",
          null,
          "Benar! Jawabanmu tepat.",
          "",
          "Kamu sudah memahami akar kuadrat sempurna.",
          "Terus semangat belajar!"
        )
        : response(
          "incorrect",
          "M2",
          "Jawabanmu belum tepat. Periksa kembali bilangan yang jika dikuadratkan menghasilkan bilangan di dalam akar.",
          "Cari bilangan yang kuadratnya sama dengan bilangan di dalam akar.",
          "Kalikan jawabanmu dengan dirinya sendiri untuk mengecek.",
          "Terus mencoba, kamu pasti bisa."
        );
    }
    return isSqrt20ProductQuestion ? incorrectRadicalProductResponse() : null;
  }

  const answerMatch = answerText.match(/^(?:(\d+)\*?)?(?:√|sqrt\(?)(\d+)\)?$/i);
  if (!answerMatch) {
    return isSqrt20ProductQuestion ? incorrectRadicalProductResponse() : null;
  }

  const coefficient = Number(answerMatch[1] || 1);
  const radicand = Number(answerMatch[2]);
  if (radicand < 1 || coefficient < 1) {
    return isSqrt20ProductQuestion ? incorrectRadicalProductResponse() : null;
  }

  if (coefficient * coefficient * radicand === target) {
    if (expectsProduct && !/[×x*]/i.test(answerText)) {
      return response(
        "partial",
        "M1",
        "Jawabanmu setara, tetapi soal meminta bentuk perkalian dua akar.",
        "Pisahkan bilangan di dalam akar menjadi faktor kuadrat sempurna dan faktor sisanya.",
        "Tuliskan setiap faktor sebagai akar, lalu hubungkan dengan tanda kali.",
        "Kamu sudah menemukan nilai yang setara; sesuaikan bentuk yang diminta."
      );
    }
    if (largestSquareFactor(radicand) > 1) {
      return response(
        "partial",
        "M1",
        "Jawabanmu setara, tetapi bentuk akarnya belum paling sederhana.",
        "Masih ada faktor kuadrat sempurna di dalam akar.",
        "Cari faktor kuadrat terbesar pada bilangan di dalam akar.",
        "Sedikit lagi, lanjutkan!"
      );
    }
    return response(
      "correct",
      null,
      "Benar! Jawabanmu setara dan sudah dalam bentuk paling sederhana.",
      "",
      "Kamu sudah berhasil menyederhanakan bentuk akar.",
      "Hebat! Pertahankan pemahamanmu."
    );
  }

  if (coefficient > 1 && isPerfectSquare(coefficient) && coefficient * radicand === target) {
    return response(
      "incorrect",
      "M3",
      "Kamu mengeluarkan faktor kuadratnya, bukan akar dari faktor itu.",
      "Yang keluar dari akar adalah akar dari faktor kuadrat sempurna.",
      "Ingat: jika faktornya 4, yang keluar adalah √4.",
      "Periksa lagi langkah mengeluarkan bilangan dari akar."
    );
  }

  if (radicand > 1 && isPerfectSquare(radicand) && coefficient * radicand === target) {
    return response(
      "incorrect",
      "M2",
      "Faktor yang kamu keluarkan bukan akar dari faktor kuadrat sempurna.",
      "Hanya akar dari bilangan kuadrat sempurna yang boleh dikeluarkan.",
      "Pilih faktor kuadrat, lalu hitung akarnya sebelum menulis koefisien.",
      "Kamu bisa memperbaikinya dengan memeriksa faktor yang dipilih."
    );
  }

  return response(
    "incorrect",
    "M2",
    "Jawabanmu belum setara dengan bentuk akar pada soal.",
    "Periksa kembali faktor yang kamu pilih dan hasil perkaliannya.",
    "Pastikan kuadrat koefisien dikali bilangan di dalam akar sama dengan bilangan semula.",
    "Terus mencoba, kamu pasti bisa."
  );
}

export function checkLocalMathAnswer(question, studentAnswer) {
  return checkSquareFactorAnswer(question, studentAnswer) ??
    checkRadicalAnswer(question, studentAnswer);
}
