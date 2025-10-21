const Job = require("../models/Job");
const parseValidationErrs = require("../util/parseValidationErrs");

exports.listJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ createdBy: req.user._id }).lean();
    res.render("jobs", { jobs, _csrf: res.locals.csrfToken });
  } catch (err) {
    console.error(err);
    req.flash("errors", "Unable to load jobs");
    res.redirect("/");
  }
};

exports.newJobForm = (req, res) => {
  res.render("job", { job: null, _csrf: res.locals.csrfToken });
};

exports.createJob = async (req, res) => {
  try {
    await Job.create({ ...req.body, createdBy: req.user._id });
    req.flash("info", "Job created successfully");
    res.redirect("/jobs");
  } catch (err) {
    const errors = parseValidationErrs(err);
    req.flash("errors", errors);
    res.redirect("/jobs/new");
  }
};

exports.editJobForm = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    }).lean();
    if (!job) {
      req.flash("errors", "Job not found");
      return res.redirect("/jobs");
    }
    res.render("job", { job, _csrf: res.locals.csrfToken });
  } catch (err) {
    console.error(err);
    res.redirect("/jobs");
  }
};

exports.updateJob = async (req, res) => {
  try {
    await Job.updateOne(
      { _id: req.params.id, createdBy: req.user._id },
      req.body
    );
    req.flash("info", "Job updated successfully");
    res.redirect("/jobs");
  } catch (err) {
    req.flash("errors", "Error updating job");
    res.redirect(`/jobs/edit/${req.params.id}`);
  }
};

exports.deleteJob = async (req, res) => {
  try {
    await Job.deleteOne({ _id: req.params.id, createdBy: req.user._id });
    req.flash("info", "Job deleted successfully");
  } catch (err) {
    req.flash("errors", "Error deleting job");
  }
  res.redirect("/jobs");
};
