import { jsxDEV as reactJsxDEV, Fragment } from "react/jsx-dev-runtime";
import { localizeProps } from "./jsx-runtime";

export { Fragment };

export function jsxDEV(...args: Parameters<typeof reactJsxDEV>) {
  args[1] = localizeProps(args[1]);
  return reactJsxDEV(...args);
}
