import {IconBraces,IconRoute,IconSchool,IconTestPipe,IconBulb,IconChartBar,IconCloud,IconSettings} from "@tabler/icons-react";
import type {ExpertiseIcon as SymbolName} from "../lib/expertises";
const icons={test:IconTestPipe,code:IconBraces,school:IconSchool,route:IconRoute,bulb:IconBulb,chart:IconChartBar,cloud:IconCloud,settings:IconSettings};
export function ExpertiseIcon({name,size=28}:{name:SymbolName;size?:number}) {
  const Icon=icons[name];
  return <Icon size={size} stroke={1.6} aria-hidden="true"/>;
}
