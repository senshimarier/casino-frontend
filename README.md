Casino Frontend - Wallet & Betting State Management

Este repositorio contiene el módulo frontend para la gestión de saldo (fichas) y el motor de apuestas del sistema generador de valores aleatorios (Casino). Está construido con **Next.js** y utiliza **Zustand** para un manejo de estado global predecible, rápido y escalable.

Arquitectura del Store (Zustand)

El estado global (`useWalletStore`) está diseñado para interactuar directamente con la API de NestJS. Maneja tres pilares fundamentales:

1. **Gestión de Saldo (`fetchBalance`)**: Se comunica con el `GetBalanceService` del backend para mantener en sincronía el saldo en fichas, la conversión a dinero real (`chipsInMoney`), el color de la ficha de alto valor (`chipColor`) y el historial de transacciones.
2. **Motor de Apuestas (`placeBet`)**: Prepara y envía los datos al controlador `WalletController` mediante el endpoint `/wallet/bet`. Cumple estrictamente con el contrato del `ProcessBetDto` (`userId`, `chipsAmount`, `gameDescription`).
3. **Experiencia de Usuario (UX)**: Implementa banderas de estado (`isLoading`, `isBetting`) y gestión de errores (`error`) para proveer retroalimentación visual inmediata al usuario (ej. deshabilitar botones de apuesta mientras se procesa la transacción, o mostrar alertas si hay fondos insuficientes).

Instalación y Configuración

1. Clona el repositorio e instala las dependencias:
   ```bash
   npm install
   # o
   yarn install
