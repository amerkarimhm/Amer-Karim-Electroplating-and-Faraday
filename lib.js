/*
 * Electroplating: the charge that passes, the mass it deposits, the thickness it makes,
 * and the time a coat of a wanted thickness needs.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Plating = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var F = 96485;  // coulombs per mole of electrons

  var METALS = {
    copper: { nameAr: 'النحاس', symbol: 'Cu', molarMass: 63.55, electrons: 2, density: 8.96 },
    nickel: { nameAr: 'النيكل', symbol: 'Ni', molarMass: 58.69, electrons: 2, density: 8.90 },
    silver: { nameAr: 'الفضة', symbol: 'Ag', molarMass: 107.87, electrons: 1, density: 10.49 },
    zinc: { nameAr: 'الزنك', symbol: 'Zn', molarMass: 65.38, electrons: 2, density: 7.14 },
    chromium: { nameAr: 'الكروم', symbol: 'Cr', molarMass: 52.0, electrons: 3, density: 7.19 }
  };

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function metal(key) {
    var m = METALS[key];
    if (!m) fail('المعدن لازم يكون من القائمة');
    return { key: key, nameAr: m.nameAr, symbol: m.symbol, molarMass: m.molarMass, electrons: m.electrons, density: m.density };
  }

  function list() {
    return Object.keys(METALS).map(function (k) {
      return { key: k, nameAr: METALS[k].nameAr, symbol: METALS[k].symbol };
    });
  }

  /* Faraday's law: m = (M I t) / (n F). */
  function deposit(key, currentA, minutes) {
    var m = metal(key);
    var i = positive(currentA, 'التيار لازم يكون أكبر من صفر');
    var t = positive(minutes, 'الزمن لازم يكون أكبر من صفر') * 60;
    var charge = i * t;
    var molesElectrons = charge / F;
    var moles = molesElectrons / m.electrons;
    return {
      chargeC: charge,
      molesElectrons: molesElectrons,
      moles: moles,
      massG: moles * m.molarMass,
      metal: m.nameAr
    };
  }

  /* The thickness that mass makes on an area: t = m / (rho A). */
  function thickness(massG, key, areaCm2) {
    var m = positive(massG, 'الكتلة لازم تكون أكبر من صفر');
    var met = metal(key);
    var a = positive(areaCm2, 'المساحة لازم تكون أكبر من صفر');
    var volume = m / met.density;
    var cm = volume / a;
    return { thicknessCm: cm, thicknessUm: cm * 1e4, volumeCm3: volume };
  }

  /* The time a wanted thickness needs at a given current. */
  function timeForThickness(key, areaCm2, targetUm, currentA) {
    var met = metal(key);
    var a = positive(areaCm2, 'المساحة لازم تكون أكبر من صفر');
    var um = positive(targetUm, 'السماكة المطلوبة لازم تكون أكبر من صفر');
    var i = positive(currentA, 'التيار لازم يكون أكبر من صفر');
    var cm = um / 1e4;
    var volume = cm * a;
    var mass = volume * met.density;
    var moles = mass / met.molarMass;
    var charge = moles * met.electrons * F;
    var seconds = charge / i;
    return { massG: mass, chargeC: charge, seconds: seconds, minutes: seconds / 60, hours: seconds / 3600 };
  }

  return { F: F, metals: list, metal: metal, deposit: deposit, thickness: thickness, timeForThickness: timeForThickness };
});
