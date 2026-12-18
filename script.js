(() => {
  "use strict";

  const plans = {
    starter: { name: "Wallet Starter", price: 7 },
    everyday: { name: "Everyday Lifter", price: 12 },
    court: { name: "Court & Turf", price: 18 },
    recovery: { name: "Recovery Warrior", price: 24 },
    vip: { name: "All Access VIP", price: 32 }
  };
  const storageKey = "vladWalletWarriorRequests";
  const nav = document.querySelector(".primary-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const productsDropdown = document.querySelector(".nav-dropdown");
  const productsToggle = document.querySelector(".nav-dropdown-toggle");
  const annotationToggle = document.querySelector(".annotation-toggle");
  const bookingForm = document.querySelector("#booking-form");
  const bookingPlan = document.querySelector("#booking-plan");
  const requestType = document.querySelector("#request-type");
  const ageInput = bookingForm.elements.age;
  const guardianField = document.querySelector("#guardian-field");
  const guardianInput = bookingForm.elements.guardianConsent;
  const visitOptions = document.querySelector("#visit-options");
  const visitDate = document.querySelector("#visit-date");
  const visitTime = document.querySelector("#visit-time");
  const formFeedback = document.querySelector("#form-feedback");
  const receiptPanel = document.querySelector("#receipt-panel");
  const legalDialog = document.querySelector("#legal-modal");
  const modalTitle = document.querySelector("#modal-title");
  const modalBody = document.querySelector("#modal-body");
  const modalTag = document.querySelector("#modal-tag");
  const modalEyebrow = document.querySelector("#modal-eyebrow");
  let previousFocus = null;
  let storageWarning = "";

  const today = new Date();
  visitDate.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  function closeProductsMenu() {
    productsDropdown?.classList.remove("is-open");
    productsToggle?.setAttribute("aria-expanded", "false");
  }

  function closeMenu() {
    nav?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation menu");
    closeProductsMenu();
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    nav?.classList.toggle("is-open", !isOpen);
    if (isOpen) closeProductsMenu();
  });

  productsToggle?.addEventListener("click", () => {
    const isOpen = productsToggle.getAttribute("aria-expanded") === "true";
    productsToggle.setAttribute("aria-expanded", String(!isOpen));
    productsDropdown?.classList.toggle("is-open", !isOpen);
  });

  document.addEventListener("click", (event) => {
    if (productsDropdown && !productsDropdown.contains(event.target)) closeProductsMenu();
  });

  nav?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  if (window.matchMedia("(pointer: fine)").matches) {
    let pointerFrame = null;
    let pointerX = 50;
    let pointerY = 50;

    window.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (pointerFrame !== null) return;
      pointerFrame = window.requestAnimationFrame(() => {
        document.body.style.setProperty("--cursor-x", `${pointerX}px`);
        document.body.style.setProperty("--cursor-y", `${pointerY}px`);
        document.body.classList.add("pointer-ready");
        pointerFrame = null;
      });
    }, { passive: true });

    document.querySelectorAll(".plan-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--spot-x", `${(x / rect.width) * 100}%`);
        card.style.setProperty("--spot-y", `${(y / rect.height) * 100}%`);
        card.style.setProperty("--card-rx", `${((rect.height / 2 - y) / rect.height) * 5}deg`);
        card.style.setProperty("--card-ry", `${((x - rect.width / 2) / rect.width) * 6}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--spot-x", "50%");
        card.style.setProperty("--spot-y", "50%");
        card.style.setProperty("--card-rx", "0deg");
        card.style.setProperty("--card-ry", "0deg");
      });
    });

    const heroPhoto = document.querySelector(".hero-photo");
    let heroFrame = null;
    function updateHeroDrift() {
      if (!heroPhoto) return;
      const rect = heroPhoto.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const shift = ((rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight) * -8;
      heroPhoto.style.backgroundPosition = `center calc(46% + ${shift}px)`;
    }
    window.addEventListener("scroll", () => {
      if (heroFrame !== null) return;
      heroFrame = window.requestAnimationFrame(() => {
        updateHeroDrift();
        heroFrame = null;
      });
    }, { passive: true });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (legalDialog?.open) {
      event.preventDefault();
      closeLegalDialog();
      return;
    }
    closeMenu();
  });

  annotationToggle?.addEventListener("click", () => {
    const isVisible = annotationToggle.getAttribute("aria-pressed") === "true";
    document.body.classList.toggle("annotations-hidden", isVisible);
    annotationToggle.setAttribute("aria-pressed", String(!isVisible));
    annotationToggle.setAttribute("aria-label", `${isVisible ? "Show" : "Hide"} worksheet annotations`);
    const state = annotationToggle.querySelector(".toggle-state");
    if (state) state.textContent = isVisible ? "Off" : "On";
  });

  const filterButtons = [...document.querySelectorAll(".filter-button")];
  const facilityCards = [...document.querySelectorAll(".facility-card")];
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      facilityCards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.zone !== filter;
      });
    });
  });

  productsDropdown?.querySelectorAll('a[href="#gym"], a[href="#turf"], a[href="#basketball"], a[href="#spa"]').forEach((link) => {
    link.addEventListener("click", () => {
      const allZonesButton = filterButtons.find((button) => button.dataset.filter === "all");
      if (allZonesButton && !allZonesButton.classList.contains("is-active")) allZonesButton.click();
    });
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((element) => revealObserver.observe(element));
  } else {
    revealItems.forEach((element) => element.classList.add("is-visible"));
  }

  function animateCounter(element) {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    const prefix = element.dataset.prefix || "";
    const suffix = element.dataset.suffix || "";
    const duration = 850;
    let startTime = null;
    function frame(time) {
      if (startTime === null) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      element.textContent = `${prefix}${value}${suffix}`;
      if (progress < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  const counters = [...document.querySelectorAll("[data-count]")];
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.65 });
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach((counter) => animateCounter(counter));
  }

  const calculatorPlan = document.querySelector("#savings-plan");
  const chainCost = document.querySelector("#chain-cost");
  const yourCost = document.querySelector("#your-cost");
  const yourPlanLabel = document.querySelector("#your-plan-label");
  const savingsAmount = document.querySelector("#savings-amount");
  const savingsLabel = document.querySelector(".savings-total span");

  function updateCalculator(planId) {
    const plan = plans[planId];
    if (!plan) return;
    const chainAnnual = 15 * 12 + 49;
    const planAnnual = plan.price * 12;
    const difference = chainAnnual - planAnnual;
    chainCost.textContent = `$${chainAnnual}`;
    yourCost.textContent = `$${planAnnual}`;
    yourPlanLabel.textContent = `${plan.name} · $${plan.price}/mo`;
    savingsAmount.textContent = `$${Math.abs(difference)}`;
    savingsLabel.textContent = difference >= 0 ? "ESTIMATED SAVINGS / YEAR" : "EXTRA COST VS. BENCHMARK / YEAR";
  }

  calculatorPlan?.addEventListener("change", () => updateCalculator(calculatorPlan.value));
  updateCalculator(calculatorPlan?.value || "court");

  function selectPlan(planId, request = "membership") {
    if (!plans[planId]) return;
    bookingPlan.value = planId;
    requestType.value = request;
    updateVisitFields();
    const form = document.querySelector("#booking");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => bookingForm.elements.name.focus({ preventScroll: true }), 450);
  }

  document.querySelectorAll(".choose-plan").forEach((button) => {
    button.addEventListener("click", () => selectPlan(button.dataset.plan));
  });

  calculatorPlan?.addEventListener("change", () => {
    const matchingCard = document.querySelector(`[data-plan-card="${calculatorPlan.value}"]`);
    document.querySelectorAll(".plan-card").forEach((card) => card.classList.remove("is-selected"));
    matchingCard?.classList.add("is-selected");
  });

  document.querySelectorAll('a[href="#booking"]').forEach((link) => {
    link.addEventListener("click", () => {
      requestType.value = link.dataset.request || "tour";
      if (plans[link.dataset.plan]) bookingPlan.value = link.dataset.plan;
      updateVisitFields();
    });
  });

  function updateGuardianField() {
    const age = Number(ageInput.value);
    const minor = age >= 12 && age <= 17;
    guardianField.classList.toggle("is-visible", minor);
    guardianInput.required = minor;
    guardianInput.setCustomValidity(minor && !guardianInput.checked ? "Parent or guardian consent is required for ages 12–17." : "");
  }

  function updateVisitFields() {
    const isTour = requestType.value === "tour";
    visitOptions.hidden = !isTour;
    visitDate.required = isTour;
    visitTime.required = isTour;
  }

  ageInput.addEventListener("input", updateGuardianField);
  guardianInput.addEventListener("change", updateGuardianField);
  requestType.addEventListener("change", updateVisitFields);
  updateGuardianField();
  updateVisitFields();

  function readRequests() {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored === null) return { requests: [], warning: "" };
      const requests = JSON.parse(stored);
      if (!Array.isArray(requests)) throw new Error("Saved requests are not in the expected format.");
      return { requests: requests.filter((request) => request && typeof request.name === "string"), warning: "" };
    } catch (error) {
      const reason = error instanceof Error ? error.message : "The browser storage could not be read.";
      return { requests: [], warning: `Saved requests could not be read: ${reason}` };
    }
  }

  function renderSavedRequests(requests) {
    const savedRequests = document.querySelector("#saved-requests");
    savedRequests.replaceChildren();
    if (requests.length === 0) return;
    const heading = document.createElement("h4");
    heading.textContent = "RECENT REQUESTS SAVED ON THIS DEVICE";
    savedRequests.append(heading);
    requests.slice(0, 3).forEach((request) => {
      const row = document.createElement("div");
      row.className = "saved-item";
      const plan = plans[request.plan];
      row.textContent = `${request.name} · ${request.requestType === "tour" ? "Tour request" : "Membership request"} · ${plan ? plan.name : "Plan"} · ${request.savedAt || "Date not recorded"}`;
      savedRequests.append(row);
    });
  }

  const savedState = readRequests();
  storageWarning = savedState.warning;
  renderSavedRequests(savedState.requests);
  if (storageWarning) formFeedback.textContent = storageWarning;

  function showReceipt(request, requests) {
    const plan = plans[request.plan];
    document.querySelector("#receipt-heading").textContent = request.requestType === "tour" ? "Your tour request is saved." : "Your membership request is saved.";
    const summary = document.querySelector("#receipt-summary");
    summary.replaceChildren();
    const rows = [
      ["Name", request.name],
      ["Request", request.requestType === "tour" ? "Gym tour" : "Membership"],
      ["Selected plan", `${plan.name} — $${plan.price}/month`],
      ["Email", request.email]
    ];
    if (request.requestType === "tour") {
      rows.push(["Preferred visit", `${request.visitDate} · ${request.visitTime}`]);
    }
    rows.push(["Receipt ID", request.id]);
    rows.forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "receipt-row";
      const labelElement = document.createElement("span");
      const valueElement = document.createElement("strong");
      labelElement.textContent = label;
      valueElement.textContent = value;
      row.append(labelElement, valueElement);
      summary.append(row);
    });
    bookingForm.hidden = true;
    receiptPanel.hidden = false;
    renderSavedRequests(requests);
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formFeedback.textContent = "";
    updateGuardianField();
    updateVisitFields();
    if (!bookingForm.reportValidity()) return;

    const age = Number(ageInput.value);
    if (age < 12 || age > 60) {
      formFeedback.textContent = "Please enter an age from 12 to 60.";
      ageInput.focus();
      return;
    }
    if (age <= 17 && !guardianInput.checked) {
      formFeedback.textContent = "Parent or guardian consent is required for ages 12–17.";
      guardianInput.focus();
      return;
    }
    if (!plans[bookingPlan.value]) {
      formFeedback.textContent = "Please choose one of the listed membership plans.";
      bookingPlan.focus();
      return;
    }

    const formData = new FormData(bookingForm);
    const request = {
      id: `WW${Date.now().toString(36).toUpperCase()}`,
      name: String(formData.get("name")).trim(),
      age,
      email: String(formData.get("email")).trim(),
      phone: String(formData.get("phone") || "").trim(),
      plan: String(formData.get("plan")),
      requestType: String(formData.get("requestType")),
      visitDate: String(formData.get("visitDate") || ""),
      visitTime: String(formData.get("visitTime") || ""),
      savedAt: new Date().toLocaleString()
    };
    const { requests, warning } = readRequests();
    storageWarning = warning;
    if (warning) {
      formFeedback.textContent = warning;
      return;
    }
    try {
      const updatedRequests = [request, ...requests].slice(0, 20);
      window.localStorage.setItem(storageKey, JSON.stringify(updatedRequests));
      formFeedback.textContent = "";
      showReceipt(request, updatedRequests);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "The browser storage could not be written.";
      formFeedback.textContent = `Your request was not saved. Browser storage error: ${reason}`;
    }
  });

  document.querySelector("#new-request").addEventListener("click", () => {
    receiptPanel.hidden = true;
    bookingForm.hidden = false;
    bookingForm.reset();
    formFeedback.textContent = storageWarning;
    updateGuardianField();
    updateVisitFields();
    bookingForm.elements.name.focus();
  });

  const legalContent = {
    privacy: {
      title: "Privacy policy",
      body: `<p class="legal-updated">Fictional assignment concept · plain language overview</p>
        <p>Wallet Warrior’s demo sign up form asks for your name, age, email, optional phone number, plan choice, and—if you request a tour—a preferred date and time. This information is used only to create a sample confirmation for this website.</p>
        <h3>Where information goes</h3><p>This is an online demonstration. Form details are saved in your browser’s local storage on this device only. They are not transmitted to a server, shared with advertisers, or used to take payment. Anyone with access to this browser profile may be able to view locally saved demo requests. Clear this browser’s site data to remove them.</p>
        <h3>Minors and contact</h3><p>Members ages 12–17 need parent or guardian consent. A real gym would confirm that consent and explain how a minor’s contact details are handled before accepting a membership.</p>
        <h3>Questions</h3><p>For this project, contact Vlad’s Wallet Warrior Gym at <a href="tel:+12155283636">215 528 3636</a> or <a href="mailto:341623@schoollane.net">341623@schoollane.net</a>. This demo does not send form details to a live membership service.</p>`
    },
    terms: {
      title: "Terms & no contract promise",
      body: `<p class="legal-updated">Fictional assignment concept · sample membership terms</p>
        <p>All five displayed prices are monthly examples for this fictional Bensalem gym. The demo does not collect payment or create a real membership. Listed access depends on the plan selected and facility rules.</p>
        <h3>Month to month, no hidden fees</h3><p>There is no long term contract, enrollment fee, or hidden charge in the proposed membership. A real member may cancel at any time before the next monthly billing date; access continues through the paid period. No cancellation penalty is intended.</p>
        <h3>Young members</h3><p>Members ages 12–17 must have parent or guardian consent. A parent or guardian must complete the real facility’s minor member paperwork and accompany a minor at sign up. Minors may use the gym only during posted staffed hours and in supervised areas; unstaffed 24/7 keycard access is for adults 18 and older.</p>
        <h3>Fair use</h3><p>Guests, court access, recovery sessions, and amenity availability follow posted safety rules and schedule availability. Prices and policies on this fictional assignment page are illustrative, not an offer for a real service.</p>`
    },
    etiquette: {
      title: "Gym etiquette & safety",
      body: `<p class="legal-updated">Fictional assignment concept · sample facility guidelines</p>
        <h3>Share the training floor</h3><ul><li>Wipe down benches, handles, and shared equipment after each use.</li><li>Return weights, keep walkways clear, and ask before working in.</li><li>Use collars when lifting and choose a weight you can control. Ask staff for help if you are unsure.</li></ul>
        <h3>Basketball court</h3><ul><li>Check posted schedules before starting a game and share court time fairly.</li><li>Wear clean indoor court shoes; no food, drinks, or rough play on the floor.</li><li>Pause play if someone is injured and alert staff.</li></ul>
        <h3>Spa recovery area</h3><ul><li>Shower before use, follow posted time limits, and keep the area calm.</li><li>Stay hydrated; leave the area if you feel unwell. Follow posted age and supervision rules.</li><li>No glass, running, or use of recovery equipment without staff guidance.</li></ul>
        <p>These are sample rules for a fictional gym. A real facility would post its current hours, supervision, accessibility, and emergency instructions on site.</p>`
    }
  };

  const facilityDetails = {
    gym: {
      title: "Gym (Weights & Cardio)",
      details: [
        ["What's in This Section", "Our main workout floor with lifting gear and cardio machines."],
        ["Features in This Section", "Free weights, dumbbells, squat racks, benches, and cardio machines like treadmills and bikes."],
        ["The Goal of This Section", "Help people get stronger, stay in shape, and just feel better about themselves without needing to spend a ton of money."],
        ["Why We Have It", "Every good gym needs solid weights, benches, racks, and cardio machines. We keep it simple so beginners don't feel lost and people who lift a lot still have everything they need."],
        ["Why It's Important", "Having good basic gear in one spot makes it way easier to stick to a routine and actually see progress over time."]
      ]
    },
    turf: {
      title: "Turf Field",
      details: [
        ["What's in This Section", "An open strip of indoor turf made for moving around and training."],
        ["Features in This Section", "Open running and agility space, room for stretching and warmups, and space for bodyweight or conditioning drills."],
        ["The Goal of This Section", "Give people open space to move around, run drills, stretch, or do workouts that you can't really do sitting on a machine."],
        ["Why We Have It", "Sometimes you don't want to just lift weights. Having turf is super useful for athletes, people training for sports, or anyone who just wants a different kind of workout."],
        ["Why It's Important", "Moving in different ways helps with balance, speed, and flexibility, and keeps workouts from feeling boring or repetitive."]
      ]
    },
    basketball: {
      title: "Basketball Court",
      details: [
        ["What's in This Section", "An indoor basketball court where members can play and stay active."],
        ["Features in This Section", "Hoops and court space for shooting around, practicing shots, or playing friendly games."],
        ["The Goal of This Section", "Make working out actually fun by letting people shoot hoops, play pickup games, and get good cardio without getting bored on a treadmill."],
        ["Why We Have It", "A lot of regular gyms around here don't have a court, or they charge way too much for one. We wanted a spot where people in Bensalem can come with friends and stay active."],
        ["Why It's Important", "When a workout feels like a sport or hanging out with friends, it's way easier to show up and stay active."]
      ]
    },
    spa: {
      title: "Spa Area",
      details: [
        ["What's in This Section", "A calm recovery spot meant for relaxing after you finish working out."],
        ["Features in This Section", "A relaxing recovery setup and quiet space to cool down and unwind after training."],
        ["The Goal of This Section", "Help your body relax and recover after a hard workout so you aren't super sore the next day."],
        ["Why We Have It", "Working out is only half of it, you also need time to chill and de-stress. Most cheap gyms skip this part, so we added it to give people a break after training."],
        ["Why It's Important", "Resting and lowering stress helps your muscles bounce back and makes it easier to come back for your next workout without burning out."]
      ]
    }
  };

  function closeLegalDialog() {
    if (legalDialog.open) legalDialog.close();
  }

  document.querySelectorAll("[data-facility-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      const content = facilityDetails[button.dataset.facilityDetail];
      if (!content) return;
      previousFocus = document.activeElement;
      modalTag.textContent = "WALLET WARRIOR / FACILITY DETAILS";
      modalEyebrow.textContent = "GET TO KNOW THE SPACE";
      modalTitle.textContent = content.title;
      modalBody.replaceChildren();
      content.details.forEach(([heading, text]) => {
        const sectionHeading = document.createElement("h3");
        const paragraph = document.createElement("p");
        sectionHeading.textContent = heading;
        paragraph.textContent = text;
        modalBody.append(sectionHeading, paragraph);
      });
      legalDialog.showModal();
      document.body.classList.add("modal-open");
      legalDialog.querySelector(".modal-close").focus();
    });
  });

  document.querySelectorAll("[data-modal]").forEach((button) => {
    button.addEventListener("click", () => {
      const content = legalContent[button.dataset.modal];
      if (!content) return;
      previousFocus = document.activeElement;
      modalTag.textContent = "WALLET WARRIOR / GOOD TO KNOW";
      modalEyebrow.textContent = "THE FINE PRINT, MADE FRIENDLY";
      modalTitle.textContent = content.title;
      modalBody.innerHTML = content.body;
      legalDialog.showModal();
      document.body.classList.add("modal-open");
      legalDialog.querySelector(".modal-close").focus();
    });
  });

  legalDialog.querySelector(".modal-close").addEventListener("click", closeLegalDialog);
  legalDialog.addEventListener("click", (event) => {
    if (event.target === legalDialog) closeLegalDialog();
  });
  legalDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeLegalDialog();
  });
  legalDialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  });

  document.querySelector("#current-year").textContent = String(new Date().getFullYear());
})();
