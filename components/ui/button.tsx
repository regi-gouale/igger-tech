"use client";
import {Button as Primitive} from "@base-ui/react/button";
import {cva} from "class-variance-authority";
const style = cva("pill", {variants:{variant:{primary:"primary", outline:"outline"}}});
export function Button({variant="primary",className="",...props}:Primitive.Props & {variant?:"primary"|"outline"}) {
  return <Primitive {...props} className={style({variant,className})}/>;
}
