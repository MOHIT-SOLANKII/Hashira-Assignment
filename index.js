const fs = require("fs");

// ---------------------------
// Convert base string → BigInt
// ---------------------------
function parseBigInt(str, base) {
  let result = 0n;
  let bigBase = BigInt(base);
  for (let char of str.toLowerCase()) {
    let digit = parseInt(char, 36); // works for 0–9, a–z
    result = result * bigBase + BigInt(digit);
  }
  return result;
}

// ---------------------------
// Build polynomial coefficients using BigInt
// ---------------------------
function getPolynomialFromRoots(testcase) {
  const { k } = testcase.keys;

  // Convert to decimal BigInt
  let roots = [];
  for (let key in testcase) {
    if (key === "keys") continue;
    let base = parseInt(testcase[key].base);
    let valueStr = testcase[key].value;
    let value = parseBigInt(valueStr, base);
    roots.push(value);
  }

  // Take first k roots
  roots = roots.slice(0, k);

  // Expand polynomial with BigInt
  let coefficients = [1n];
  for (let root of roots) {
    let newCoeffs = Array(coefficients.length + 1).fill(0n);
    for (let i = 0; i < coefficients.length; i++) {
      newCoeffs[i] -= root * coefficients[i];
      newCoeffs[i + 1] += coefficients[i];
    }
    coefficients = newCoeffs;
  }

  return { roots, coefficients };
}


function formatPolynomial(coefficients) {
  let terms = [];
  const degree = coefficients.length - 1;

  for (let i = degree; i >= 0; i--) {
    let coef = coefficients[i];
    if (coef === 0n) continue;

    let sign = coef < 0n ? " - " : (terms.length > 0 ? " + " : "");
    let absCoef = coef < 0n ? -coef : coef;

    let term = "";
    if (i === 0) {
      term = absCoef.toString();
    } else if (i === 1) {
      term = (absCoef === 1n ? "" : absCoef.toString()) + "x";
    } else {
      term = (absCoef === 1n ? "" : absCoef.toString()) + `x^${i}`;
    }

    terms.push(sign + term);
  }

  return terms.join("");
}


const data = JSON.parse(fs.readFileSync("testcases.json", "utf-8"));

for (let caseName in data) {
  let result = getPolynomialFromRoots(data[caseName]);
  console.log(`\n🔹 ${caseName}`);
  console.log("Roots (decimal):", result.roots.map(r => r.toString()));
  console.log("Polynomial Coefficients:", result.coefficients.map(c => c.toString()));
  console.log("Polynomial:", formatPolynomial(result.coefficients));
}
