const express = require("express");
const {
    getAllDestinations,
    getDestinationById,
    getDestinationsByListId,
    getUserOwnDestinations,
    createDestination,
    updateDestination,
    deleteDestination,
    updateDestinationStatus,
    addImageToDestination,
    removeImageFromDestination,
} = require("../controllers/destinationController");
const authenticateToken = require("../middleware/authenticateToken");

const destinationRouter = express.Router();

destinationRouter.use(authenticateToken);

destinationRouter.get("/", getAllDestinations);
destinationRouter.post("/", createDestination);
destinationRouter.get("/my-destinations", getUserOwnDestinations);
destinationRouter.get("/list/:listId", getDestinationsByListId);
destinationRouter.get("/:id", getDestinationById);
destinationRouter.put("/:id", updateDestination);
destinationRouter.delete("/:id", deleteDestination);

destinationRouter.patch("/:id/status", updateDestinationStatus);

destinationRouter.post("/:id/images", addImageToDestination);
destinationRouter.delete("/:id/images/:imageId", removeImageFromDestination);

module.exports = destinationRouter;
