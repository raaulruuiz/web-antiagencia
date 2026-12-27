import React from "react";
import { CasosPagina } from "./Casos";
import { CASOS_EN } from "./casosDatosEn";

// /cases: la misma página que /casos, con los textos en inglés.
export default function Cases() {
  return <CasosPagina t={CASOS_EN} />;
}
