import { Widget, Script } from 'scripting'
import TimeCard from './time-card'
import { resolveTheme } from './themes'

Widget.present(<TimeCard theme={resolveTheme(Widget.parameter)} />, { policy: 'after', date: new Date(Date.now() + 30 * 60 * 1000) })
Script.exit()
