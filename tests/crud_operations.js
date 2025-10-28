const { app } = require("../app");
const Job = require("../models/Job");
const { seed_db, testUserPassword } = require("../util/seed_db");
const get_chai = require("../utils/get_chai");
const connectDB = require("../db/connect");

describe("tests for Job CRUD operations", function () {
  before(async function () {
    const { expect, request } = await get_chai();

    this.test_user = await seed_db();

    let req = request.execute(app).get("/session/logon").send();
    let res = await req;

    const textNoLineEnd = res.text.replaceAll("\n", "");
    const csrfMatch = /_csrf[^>]*value="([^"]+)"/.exec(textNoLineEnd);
    expect(csrfMatch).to.not.be.null;
    this.csrfToken = csrfMatch[1];

    expect(res).to.have.property("headers");
    expect(res.headers).to.have.property("set-cookie");
    let cookies = res.headers["set-cookie"];
    this.csrfCookie = cookies.find((element) =>
      element.startsWith("__Host-csrfToken")
    );
    expect(this.csrfCookie).to.not.be.undefined;

    const dataToPost = {
      email: this.test_user.email,
      password: testUserPassword,
      _csrf: this.csrfToken,
    };

    req = request
      .execute(app)
      .post("/session/logon")
      .set("Cookie", this.csrfCookie)
      .set("content-type", "application/x-www-form-urlencoded")
      .redirects(0)
      .send(dataToPost);

    res = await req;
    cookies = res.headers["set-cookie"];
    this.sessionCookie = cookies.find((c) => c.startsWith("connect.sid"));
    expect(this.sessionCookie).to.not.be.undefined;
  });

  it("should return 20 jobs for the logged-in user", async function () {
    const { expect, request } = await get_chai();
    const req = request
      .execute(app)
      .get("/jobs")
      .set("Cookie", this.sessionCookie)
      .send();

    const res = await req;
    expect(res).to.have.status(200);

    const pageParts = res.text.split("<tr>");
    expect(pageParts.length).to.equal(21);
  });

  it("should add a new job", async function () {
    const { expect, request } = await get_chai();

    const { factory } = require("../util/seed_db");
    const newJob = await factory.build("job");

    const dataToPost = {
      title: newJob.title,
      company: newJob.company,
      location: newJob.location,
      salary: newJob.salary,
      _csrf: this.csrfToken,
    };

    const req = request
      .execute(app)
      .post("/jobs/add")
      .set("Cookie", `${this.csrfCookie}; ${this.sessionCookie}`)
      .set("content-type", "application/x-www-form-urlencoded")
      .send(dataToPost);

    const res = await req;
    expect(res).to.have.status(200);

    const jobs = await Job.find({ createdBy: this.test_user._id });
    expect(jobs.length).to.equal(21);
  });
});
