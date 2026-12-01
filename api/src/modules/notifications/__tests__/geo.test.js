const { distanceKm, isWithinRadius } = require("../geo");

describe("geo", () => {
  const unb = { lat: -15.7633, lng: -47.87 };

  test("distância de um ponto para ele mesmo é zero", () => {
    expect(distanceKm(unb, unb)).toBeCloseTo(0, 5);
  });

  test("1 grau de latitude vale cerca de 111 km", () => {
    expect(distanceKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.19, 1);
  });

  test("ponto próximo está dentro do raio e ponto distante está fora", () => {
    expect(isWithinRadius(unb, { lat: -15.765, lng: -47.871 }, 1)).toBe(true);
    expect(isWithinRadius(unb, { lat: -15.85, lng: -47.95 }, 5)).toBe(false);
  });
});
