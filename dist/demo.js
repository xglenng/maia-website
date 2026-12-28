(() => {
  const interactive = document.getElementById('sample-interactive');
  if (!interactive) return;

  const messages = document.getElementById('sample-messages');
  const form = document.getElementById('sample-form');
  const input = document.getElementById('sample-input');
  const reset = document.getElementById('sample-reset');
  const service = document.getElementById('sample-service');
  const confirmation = document.getElementById('sample-confirmation');
  const conversationTab = document.getElementById('sample-conversation-tab');
  const bookingTab = document.getElementById('sample-booking-tab');
  const conversation = document.getElementById('sample-conversation');
  const booking = document.getElementById('sample-booking');
  const prompts = [...interactive.querySelectorAll('[data-prompt]')];
  const slots = [...interactive.querySelectorAll('[data-slot]')];
  const business = document.getElementById('sample-business');
  const scenarios = {
    nails: {
      name: 'Gloss & Grove', type: 'Nail salon', domain: 'gloss-and-grove.example',
      headline: 'A fresh set starts here.', description: 'Gel manicures and pedicures.',
      greeting: 'Hi! Are you looking for a gel manicure or a pedicure?',
      prompts: ['How much is a gel manicure?', 'Can I book a pedicure?'],
      services: [
        ['gel', 'Gel manicure', '$45 · 45 minutes', /gel|manicure|removal/],
        ['pedicure', 'Classic pedicure', '$50 · 50 minutes', /pedicure/],
      ],
      slots: ['Monday at 10:30 AM', 'Wednesday at 1:00 PM', 'Friday at 3:30 PM'],
      detail: 'If you already have gel on, let us know so the salon can plan time for removal.',
    },
    hair: {
      name: 'Cedar & Comb', type: 'Hair salon', domain: 'cedar-and-comb.example',
      headline: 'Let’s talk hair.', description: 'Haircuts and color consultations.',
      greeting: 'Welcome! Are you looking for a haircut or planning a color change?',
      prompts: ['How much is a haircut?', 'Can I book a color consultation?'],
      services: [
        ['cut', 'Haircut and style', '$65 · 60 minutes', /haircut|hair cut|trim|style/],
        ['color', 'Color consultation', 'Complimentary · 15 minutes', /colou?r|consultation/],
      ],
      slots: ['Tuesday at 10:00 AM', 'Wednesday at 2:30 PM', 'Saturday at 11:00 AM'],
      detail: 'For a color change, the stylist can discuss your goals and confirm an estimate at the consultation.',
    },
    barber: {
      name: 'Northline Barbers', type: 'Barbershop', domain: 'northline-barbers.example',
      headline: 'Time for a fresh cut.', description: 'Cuts, fades, and beard trims.',
      greeting: 'Hey! What are you after today: a cut, a fade, or a beard trim?',
      prompts: ['How much is a skin fade?', 'Can I book a beard trim?'],
      services: [
        ['fade', 'Skin fade', '$35 · 35 minutes', /fade|cut/],
        ['beard', 'Beard trim', '$20 · 20 minutes', /beard/],
      ],
      slots: ['Monday at 12:00 PM', 'Thursday at 4:30 PM', 'Saturday at 9:30 AM'],
      detail: 'If you’d like a fade and beard trim together, the barber can help you find time for both.',
    },
    massage: {
      name: 'Stillwater Massage', type: 'Massage practice', domain: 'stillwater-massage.example',
      headline: 'Make time for a reset.', description: 'Relaxation and deep tissue sessions.',
      greeting: 'Welcome! Would you like to see the sample massage options or find a time?',
      prompts: ['How much is a relaxation massage?', 'Can I book deep tissue?'],
      services: [
        ['relaxation', 'Relaxation massage', '$85 · 60 minutes', /relaxation|swedish|60/],
        ['deep', 'Deep tissue massage', '$105 · 75 minutes', /deep tissue|75/],
      ],
      slots: ['Tuesday at 12:00 PM', 'Friday at 10:30 AM', 'Saturday at 2:00 PM'],
      detail: 'Your therapist can answer questions about the session before you book.',
    },
    skin: {
      name: 'Fern Skin Studio', type: 'Esthetician', domain: 'fern-skin.example',
      headline: 'Make time for your skin.', description: 'Facials and skin consultations.',
      greeting: 'Hi! Are you interested in a facial or a consultation with an esthetician?',
      prompts: ['How much is a facial?', 'Can I book a skin consultation?'],
      services: [
        ['facial', 'Express facial', '$60 · 30 minutes', /facial/],
        ['skin', 'Skin consultation', 'Complimentary · 15 minutes', /consultation|consult/],
      ],
      slots: ['Monday at 2:00 PM', 'Thursday at 11:30 AM', 'Friday at 4:00 PM'],
      detail: 'If you’re unsure which service to choose, start with a consultation.',
    },
    tattoo: {
      name: 'Juniper Ink', type: 'Tattoo studio', domain: 'juniper-ink.example',
      headline: 'Made for your story.', description: 'Thoughtful tattoos, from first idea to final detail.',
      greeting: 'Hi! Welcome to Juniper Ink. What are you thinking about for your next tattoo?',
      prompts: ['How much is a fine-line tattoo?', 'Can I book a consultation?'],
      services: [
        ['consultation', 'Tattoo consultation', 'Complimentary'],
        ['tattoo', 'Fine-line tattoo', '$250 sample price'],
      ],
      slots: ['Tuesday at 11:00 AM', 'Thursday at 2:00 PM', 'Saturday at 12:30 PM'],
    },
  };
  let scenario = scenarios[business.value];
  let replyTimer;

  function setTab(selected, focus = false) {
    const showConversation = selected === conversationTab;
    for (const tab of [conversationTab, bookingTab]) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    conversation.hidden = !showConversation;
    booking.hidden = showConversation;
    if (focus) selected.focus();
  }

  function addMessage(sender, text) {
    const message = document.createElement('div');
    message.className = `sample-message ${sender === 'You' ? 'sample-message-client' : 'sample-message-maia'}`;
    const label = document.createElement('strong');
    label.textContent = sender;
    const body = document.createElement('p');
    body.textContent = text;
    message.append(label, body);
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  function replyFor(question) {
    const text = question.toLowerCase();
    if (scenario !== scenarios.tattoo) {
      const match = scenario.services.find(([, , , keywords]) => keywords.test(text));
      if (match) {
        const [id, name, details] = match;
        service.value = id;
        return `${name}: ${details} in this demo. ${scenario.detail} Open “Book a time” to try a sample appointment.`;
      }
      if (/\b(book|booking|schedule|appointment|available|availability|time|times)\b/.test(text)) {
        return 'Open “Book a time” to see example availability for either service.';
      }
      const options = scenario.services.map(([, name, details]) => `${name} (${details})`).join(' or ');
      return `In this demo, I can help with ${options}. For other questions, a team member can step in.`;
    }
    if (/\b(piercing|piercings|cover[\s-]?up|removal|aftercare|refund|cancel|reschedul|walk[\s-]?in)\b/.test(text)) {
      return "This sample only has details for fine-line tattoos and consultations. In a real conversation, the artist can step in to help with other questions.";
    }
    if (/\b(consult|consultation)\b/.test(text)) {
      service.value = 'consultation';
      return "A consultation at Juniper Ink is complimentary. We can talk through your idea before the artist confirms the design and price. Try “Book a time” to choose a sample slot.";
    }
    if (/\b(price|prices|pricing|cost|costs|much|charge|charges|deposit)\b/.test(text)) {
      service.value = 'tattoo';
      return "Our sample fine-line tattoo session is $250 for two hours, with a $50 deposit. The artist confirms the final estimate for your design. You can choose a sample time in “Book a time.”";
    }
    if (/\b(book|booking|appointment|schedule|availability|available|time|times)\b/.test(text)) {
      if (/\b(tattoo|fine[\s-]?line)\b/.test(text)) service.value = 'tattoo';
      return "We can start with a complimentary consultation or a sample fine-line tattoo session. Open “Book a time” to choose a fictional service and time.";
    }
    if (/\b(service|services|tattoo|tattoos|fine[\s-]?line)\b/.test(text)) {
      return "Juniper Ink’s sample services include fine-line tattoos and complimentary consultations. A two-hour fine-line session is shown at $250, with a $50 deposit; the artist confirms the final estimate.";
    }
    return "I can help with this sample studio’s fine-line tattoo price, consultations, and example booking times. Try asking about one of those, or imagine the artist stepping in for anything else.";
  }

  function send(text) {
    const question = text.trim();
    if (!question || replyTimer) return;
    addMessage('You', question);
    const reply = replyFor(question);
    confirmation.hidden = true;
    confirmation.textContent = '';
    input.value = '';
    input.disabled = true;
    form.querySelector('button').disabled = true;
    prompts.forEach(button => { button.disabled = true; });
    const typing = addMessage('Maia', 'Typing…');
    replyTimer = window.setTimeout(() => {
      typing.remove();
      addMessage('Maia', reply);
      input.disabled = false;
      form.querySelector('button').disabled = false;
      prompts.forEach(button => { button.disabled = false; });
      replyTimer = undefined;
    }, 700);
  }

  function resetDemo() {
    window.clearTimeout(replyTimer);
    replyTimer = undefined;
    messages.replaceChildren();
    input.value = '';
    input.disabled = false;
    form.querySelector('button').disabled = false;
    prompts.forEach(button => { button.disabled = false; });
    service.selectedIndex = 0;
    confirmation.hidden = true;
    confirmation.textContent = '';
    setTab(conversationTab);
    addMessage('Maia', scenario.greeting);
  }

  function selectBusiness() {
    scenario = scenarios[business.value];
    document.getElementById('sample-address').textContent = scenario.domain;
    document.getElementById('sample-brand').textContent = `✦ ${scenario.name.toUpperCase()}`;
    document.getElementById('sample-business-type').textContent = `FICTIONAL ${scenario.type.toUpperCase()}`;
    document.getElementById('sample-business-headline').textContent = scenario.headline;
    document.getElementById('sample-business-description').textContent = scenario.description;
    document.getElementById('sample-business-services').textContent = scenario.services.map(([, name]) => name).join(' · ');
    document.getElementById('sample-chat-name').textContent = scenario.name;
    service.replaceChildren(...scenario.services.map(([id, name, details]) => new Option(`${name} · ${details}`, id)));
    prompts.forEach((button, index) => {
      button.textContent = scenario.prompts[index];
      button.dataset.prompt = scenario.prompts[index];
    });
    slots.forEach((button, index) => {
      button.dataset.slot = scenario.slots[index];
      button.textContent = scenario.slots[index].replace(' at ', ' · ');
    });
    resetDemo();
  }

  business.addEventListener('change', selectBusiness);
  form.addEventListener('submit', event => {
    event.preventDefault();
    send(input.value);
  });
  prompts.forEach(button => button.addEventListener('click', () => send(button.dataset.prompt)));
  reset.addEventListener('click', resetDemo);
  conversationTab.addEventListener('click', () => setTab(conversationTab));
  bookingTab.addEventListener('click', () => setTab(bookingTab));
  document.getElementById('sample-open-booking').addEventListener('click', () => setTab(bookingTab, true));
  [conversationTab, bookingTab].forEach(tab => tab.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setTab(tab === conversationTab ? bookingTab : conversationTab, true);
    }
  }));
  service.addEventListener('change', () => {
    confirmation.hidden = true;
    confirmation.textContent = '';
  });
  slots.forEach(button => button.addEventListener('click', () => {
    const [, selectedService] = scenario.services[service.selectedIndex];
    confirmation.textContent = `Demo confirmation: ${selectedService}, ${button.dataset.slot}. This is only an example; no appointment has been booked.`;
    confirmation.hidden = false;
  }));

  selectBusiness();
  document.getElementById('sample-industry').hidden = false;
  interactive.hidden = false;
  reset.hidden = false;
})();
