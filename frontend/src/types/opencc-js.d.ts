/** opencc-js 1.0.5 未随包提供 .d.ts；此处只声明本项目用到的 API。 */
declare module "opencc-js/cn2t" {
  export function Converter(options?: { from?: string; to?: string }): (text: string) => string;
  export function CustomConverter(dict: unknown): (text: string) => string;
}
