const express = require("express");
const router = express.Router();
const jobsController = require("../controllers/jobs");

// Routes follow the homework’s specification
router.get("/", jobsController.listJobs);
router.get("/new", jobsController.newJobForm);
router.post("/", jobsController.createJob);
router.get("/edit/:id", jobsController.editJobForm);
router.post("/update/:id", jobsController.updateJob);
router.post("/delete/:id", jobsController.deleteJob);

module.exports = router;
