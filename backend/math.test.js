import { describe, expect, it } from "vitest";
import {
  checkLocalMathAnswer,
  checkRadicalAnswer,
  checkSquareFactorAnswer,
} from "./math.js";

describe("checkSquareFactorAnswer", () => {
  const question = "Faktor kuadrat sempurna terbesar dari 72 adalah berapa?";

  it("accepts the largest square factor and distinguishes a smaller one", () => {
    expect(checkSquareFactorAnswer(question, "36").status).toBe("correct");
    expect(checkSquareFactorAnswer(question, "9").status).toBe("partial");
  });

  it("does not intercept simplification questions containing the same phrase", () => {
    expect(checkSquareFactorAnswer(
      "Sederhanakan √72 dengan mencari faktor kuadrat sempurna terbesar.",
      "6√2"
    )).toBeNull();
  });
});

describe("checkRadicalAnswer", () => {
  it("checks both parts of the square-root comparison lesson", () => {
    const question = "Apa perbedaan √49 dan √50? Manakah yang menghasilkan bilangan bulat?";
    expect(checkRadicalAnswer(
      question,
      "√49 hasilnya 7, sedangkan √50 bukan bilangan bulat."
    ).status).toBe("correct");
    expect(checkRadicalAnswer(
      question,
      "√49 = 7, sedangkan √50 = 5√2."
    ).status).toBe("correct");
    expect(checkRadicalAnswer(question, "√49 hasilnya 7").status).toBe("partial");
  });

  it("requires the largest square factor in a product-of-roots answer", () => {
    const question = "Tuliskan √20 sebagai perkalian akar dengan menggunakan faktor kuadrat sempurna terbesar.";
    expect(checkRadicalAnswer(question, "√4 × √5").status).toBe("correct");
    expect(checkRadicalAnswer(question, "√20 = √4 × √5").status).toBe("correct");
    expect(checkRadicalAnswer(
      question,
      "√20 = √(4 × 5) = √4 × √5 = 2√5"
    ).status).toBe("correct");
    expect(checkRadicalAnswer(
      question,
      "√20 = √(4 × 5) = √4 × √5 = 3√5"
    )?.status).not.toBe("correct");
    expect(checkRadicalAnswer(question, "√2 × √10").status).toBe("partial");
    expect(checkRadicalAnswer(question, "2√5").status).toBe("partial");
  });

  it("accepts equivalent simplified radicals and detects an equivalent unsimplified form", () => {
    const question = "Sederhanakan √72 dengan mencari faktor kuadrat sempurna terbesar.";
    expect(checkRadicalAnswer(question, "6√2").status).toBe("correct");
    expect(checkRadicalAnswer(question, "3√8").status).toBe("partial");
  });

  it("checks perfect-square roots numerically", () => {
    expect(checkRadicalAnswer("Tentukan nilai √144.", "12").status).toBe("correct");
    expect(checkRadicalAnswer("Tentukan nilai √144.", "14").status).toBe("incorrect");
  });

  it("accepts a correct radical answer with a story-problem unit", () => {
    expect(checkRadicalAnswer(
      "Sebuah taman berbentuk persegi memiliki luas 72 m². Tentukan panjang sisi taman dalam bentuk akar paling sederhana.",
      "6√2 m"
    ).status).toBe("correct");
  });
});

describe("checkLocalMathAnswer", () => {
  const question = "Tuliskan √20 sebagai perkalian akar dengan menggunakan faktor kuadrat sempurna terbesar.";

  it("checks the complete √20 solution locally instead of falling through to AI", () => {
    const answer = "√20 = √(4 × 5) = √4 × √5 = 2√5";

    expect(checkSquareFactorAnswer(question, answer)).toBeNull();
    expect(checkLocalMathAnswer(question, answer)?.status).toBe("correct");
  });

  it("returns a local incorrect result for an unrecognized √20 product answer", () => {
    expect(checkLocalMathAnswer(question, "jawaban saya belum tahu")?.status)
      .toBe("incorrect");
  });
});
