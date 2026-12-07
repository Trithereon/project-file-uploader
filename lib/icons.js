import { icon } from "@fortawesome/fontawesome-svg-core";
import { faFolder, faFile } from "@fortawesome/free-regular-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import {
  faTrash,
  faEllipsisV,
  faSquareCaretUp,
  faSquareCaretDown,
} from "@fortawesome/free-solid-svg-icons";

const registry = {
  folder: faFolder,
  file: faFile,
  github: faGithub,
  trash: faTrash,
  menu: faEllipsisV,
  caretUp: faSquareCaretUp,
  caretDown: faSquareCaretDown,
};

export default function fa(name, options = {}) {
  const def = registry[name];
  if (!def) throw new Error(`Unknown icon: ${name}`);
  return icon(def, options).html.join("");
}
