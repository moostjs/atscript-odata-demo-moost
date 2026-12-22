// Two sample users, picked in the page's header. The service never sees them: it knows one technical user (space.ts).
// What each may do is in rules.ts.
import { currentIncomingRequest } from "@atscript/moost-odata";
import { Get } from "@moostjs/event-http";
import { Controller } from "moost";

export interface User {
  id: string;
  name: string;
  title: string;
  /** Sales works for one country, a manager for all of them. */
  role: "manager" | "sales";
  country?: string;
}

const users: User[] = [
  { id: "marco", name: "Marco", title: "manager", role: "manager" },
  { id: "lena", name: "Lena", title: "sales Germany", role: "sales", country: "DE" },
];

/** The user of the current request. A sample only: the cookie is not checked, so anyone may be anyone. In your app this
 *  function returns the signed-in user: https://aooth.moost.org/moost/auth-guard */
export const currentUser = (): User => users.find((user) => user.id === currentIncomingRequest().cookie("user")) ?? users[0]!;

/** GET /api/me: who the page works for, and who it may switch to. */
@Controller("api/me")
export class MeController {
  @Get("")
  me() {
    return { user: currentUser(), users };
  }
}
