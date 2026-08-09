const test = require("node:test");
const assert = require("node:assert/strict");

const {
  findActiveSectionId,
  getSectionTriggerLine,
} = require("../js/section-nav-state.js");

test("uses the section scroll margin as the divider activation line", () => {
  assert.equal(getSectionTriggerLine(70, "90px"), 90);
  assert.equal(getSectionTriggerLine(140, "125px"), 125);
});

test("leaves the portfolio index unselected before the first divider", () => {
  const sections = [
    { id: "sobre-mi", top: 760 },
    { id: "habilidades", top: 1420 },
  ];

  assert.equal(findActiveSectionId(sections, 82), null);
});

test("activates a section when its divider reaches the header edge", () => {
  const sections = [
    { id: "sobre-mi", top: 82 },
    { id: "habilidades", top: 740 },
  ];

  assert.equal(findActiveSectionId(sections, 82), "sobre-mi");
});

test("selects the latest divider that crossed the header edge", () => {
  const sections = [
    { id: "sobre-mi", top: -1250 },
    { id: "habilidades", top: -590 },
    { id: "formacion", top: 81 },
    { id: "certificaciones", top: 820 },
  ];

  assert.equal(findActiveSectionId(sections, 82), "formacion");
});

test("selects the final section when scrolling reaches the page bottom", () => {
  const sections = [
    { id: "proyectos", top: -420 },
    { id: "cv", top: 260 },
  ];

  assert.equal(findActiveSectionId(sections, 90, true), "cv");
});
