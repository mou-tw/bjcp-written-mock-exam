# ADR-0002：PrimeVue 停在 4.x，TypeScript 停在 6.0

- 日期：2027-01-01
- 狀態：提議，等使用者在 PR 確認
- 提議的人：Claude（建立骨架時）

## 背景

規範指定 PrimeVue（Aura 主題）與 TypeScript，沒有寫主版本。

- PrimeVue 5 與 `@primeuix/themes` 3 改成商用授權：要有 license key，只有符合條件的個人或小型組織可以免費用，而且每年要重新確認資格。PrimeVue 4.5.5 與 `@primeuix/themes` 2.0.3 是 MIT。
- `primeicons` 最新的 8.x 也不是 MIT。
- `typescript-eslint` 8 只支援 TypeScript 6.1 以前的版本，還不能用 TypeScript 7。

## 決定

1. 用 PrimeVue 4.x 與 `@primeuix/themes` 2.x。repo 是公開的，不需要處理 license key。
2. 不裝 `primeicons`；之後需要圖示時，先確認那個版本的授權。
3. 用 TypeScript 6.0.x，等 `typescript-eslint` 支援 7 再升級。

## 後果

- 升級套件時，不把 PrimeVue 升到 5、`@primeuix/themes` 升到 3，除非先改這份 ADR。
- PrimeVue 4 之後可能不再更新。
