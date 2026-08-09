(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) {
    root.findActiveSectionId = api.findActiveSectionId;
    root.getSectionTriggerLine = api.getSectionTriggerLine;
  }
})(typeof window !== "undefined" ? window : null, function () {
  function getSectionTriggerLine(headerBottom, scrollMarginTop) {
    const marginTop = Number.parseFloat(scrollMarginTop);
    return Number.isFinite(marginTop) ? marginTop : headerBottom;
  }

  function findActiveSectionId(sectionPositions, triggerLine, isAtPageEnd = false) {
    if (isAtPageEnd && sectionPositions.length) {
      return sectionPositions[sectionPositions.length - 1].id;
    }

    let activeSectionId = null;

    for (const section of sectionPositions) {
      if (section.top > triggerLine) break;
      activeSectionId = section.id;
    }

    return activeSectionId;
  }

  return { findActiveSectionId, getSectionTriggerLine };
});
