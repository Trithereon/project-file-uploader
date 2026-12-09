import { icon } from "@fortawesome/fontawesome-svg-core";
import { faFolder, faFile } from "@fortawesome/free-regular-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import {
  faTrash,
  faEllipsisV,
  faSquareCaretUp,
  faSquareCaretDown,
  faFolderPlus,
  faCloudArrowUp,
} from "@fortawesome/free-solid-svg-icons";

const registry = {
  folder: faFolder,
  file: faFile,
  github: faGithub,
  trash: faTrash,
  menu: faEllipsisV,
  caretUp: faSquareCaretUp,
  caretDown: faSquareCaretDown,
  newFolder: faFolderPlus,
  upload: faCloudArrowUp,
};

export default function fa(name, options = {}) {
  return icon(registry[name], options).html.join("");
}
