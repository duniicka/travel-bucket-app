const express = require("express");
const {
    getAllLists,
    getListById,
    createList,
    deleteList,
    updateList,
    getUserOwnLists,
    getUserCollaborativeLists,
    addCollaboratorToList,
    removeCollaboratorFromList,
    addDestinationToList,
    removeDestinationFromList
} = require("../controllers/listController");
const authenticateToken = require("../middleware/authenticateToken");
const uploadMiddleware = require("../middleware/uploadMiddleware");
const listRouter = express.Router();

listRouter.use(authenticateToken);

listRouter.get("/", getAllLists);
listRouter.get("/my-lists", getUserOwnLists);
listRouter.get("/collaborative", getUserCollaborativeLists);
listRouter.get("/:id", getListById);
listRouter.put("/:id", updateList);
listRouter.delete("/:id", deleteList);

listRouter.post("/:id/collaborators", addCollaboratorToList);
listRouter.delete("/:id/collaborators/:collaboratorId", removeCollaboratorFromList);

listRouter.post("/:id/destinations", addDestinationToList);
listRouter.delete("/:id/destinations/:destinationId", removeDestinationFromList);

listRouter.post(
  "/",
  uploadMiddleware("lists").single("coverImage"),
  createList
);

module.exports = listRouter;
