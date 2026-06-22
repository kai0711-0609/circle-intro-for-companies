document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================================
     2. DYNAMIC STICKY HEADER & ACTIVE SECTIONS
     ========================================================================= */
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });


  /* =========================================================================
     3. MOBILE NAVIGATION HAMBURGER MENU
     ========================================================================= */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  function toggleMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
  }

  hamburger.addEventListener('click', toggleMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        toggleMenu();
      }
    });
  });


  /* =========================================================================
     4. MOCK TERMINAL COMPONENT LOGIC
     ========================================================================= */
  const terminalInput = document.getElementById('term-input');
  const terminalOutput = document.getElementById('term-output');
  const terminalBody = document.getElementById('term-body');

  const history = [];
  let historyIdx = -1;

  // Help information
  const COMMANDS = {
    help: 'Available commands:\n  about     - What is semicolon?\n  skills    - Technologies we use and teach\n  join      - How to join semicolon\n  clear     - Clear terminal history',
    about: 'semicolon is a university web creation circle founded in 2023.\nWe build beautiful web apps, teach design and development from scratch, \nand join national hackathons together. All skill levels welcome!',
    skills: 'semicolon Tech Stack:\n  [Design]   Figma, CSS Grid, UI/UX prototyping\n  [Frontend] HTML5, JavaScript (ES6+), React, TailwindCSS\n  [Backend]  Node.js, Express, Firebase\n  [Tools]    Git & GitHub, Netlify, Vercel',
    join: 'To join semicolon, please contact our official SNS accounts or join our Discord server (discord.gg/semicolon). We look forward to building the web with you!'
  };

  function appendTerminalLine(text, isCommand = false, prompt = '$ ') {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    
    if (isCommand) {
      line.innerHTML = `<span class="t-prompt">${prompt}</span><span class="t-command">${escapeHTML(text)}</span>`;
    } else {
      line.innerHTML = `<span class="t-output">${text.replace(/\n/g, '<br>')}</span>`;
    }
    
    terminalOutput.appendChild(line);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  function executeCommand(cmd) {
    const cleanCmd = cmd.trim().toLowerCase();
    
    if (cleanCmd === '') return;

    history.push(cmd);
    historyIdx = history.length;

    appendTerminalLine(cmd, true);

    if (cleanCmd === 'clear') {
      terminalOutput.innerHTML = '';
      return;
    }



    if (COMMANDS[cleanCmd]) {
      appendTerminalLine(COMMANDS[cleanCmd]);
    } else {
      appendTerminalLine(`Command not found: '${escapeHTML(cmd)}'. Type 'help' for options.`);
    }
  }

  // Event Listener for Terminal Input
  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const command = terminalInput.value;
      executeCommand(command);
      terminalInput.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIdx > 0) {
        historyIdx--;
        terminalInput.value = history[historyIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx < history.length - 1) {
        historyIdx++;
        terminalInput.value = history[historyIdx];
      } else {
        historyIdx = history.length;
        terminalInput.value = '';
      }
    }
  });

  // Focus terminal input when clicking anywhere inside terminal body
  terminalBody.addEventListener('click', () => {
    terminalInput.focus();
  });


  /* =========================================================================
     9. LOAD ACTIVITIES & MEMBERS FROM JSON DATA
     ========================================================================= */
  const activitiesContainer = document.getElementById('activities-list-container');
  const membersContainer = document.getElementById('members-list-container');

  function renderActivities(activities) {
    if (!activitiesContainer) return;
    activitiesContainer.innerHTML = '';
    
    activities.forEach(act => {
      const card = document.createElement('div');
      card.className = 'glass-card activity-detail-card';
      
      card.innerHTML = `
        ${act.badge ? `<span class="activity-badge">${act.badge}</span>` : ''}
        <h3>${act.title}</h3>
        <p class="activity-desc">${act.description}</p>
      `;
      activitiesContainer.appendChild(card);
    });
  }

  function renderMembers(members) {
    if (!membersContainer) return;
    membersContainer.innerHTML = '';
    
    members.forEach(mem => {
      const card = document.createElement('div');
      card.className = 'glass-card member-card';
      
      const skillsHTML = mem.skills.map(skill => `<span class="member-skill-tag">${skill}</span>`).join('');
      
      card.innerHTML = `
        <div class="member-avatar">${mem.emoji || '💻'}</div>
        <h3 class="member-name">${mem.name}</h3>
        <div class="member-role">${mem.role}</div>
        <div class="member-grade">${mem.grade}</div>
        <p class="member-comment">“ ${mem.comment} ”</p>
        <div class="member-skills">
          ${skillsHTML}
        </div>
      `;
      membersContainer.appendChild(card);
    });
  }

  // Fallback data if JSON fails to fetch (e.g. offline direct HTML access)
  const fallbackData = {
    activities: [
      {
        badge: "定期活動",
        title: "週次勉強会 & もくもく会",
        schedule: "毎週金曜日 18:00 - 20:00",
        description: "毎週金曜日に大学の講義室またはオンライン（Discord）にて開催しています。前半は先輩による技術講義、後半はもくもく自習タイムです。",
        techStack: ["HTML/CSS", "JavaScript", "Git"]
      }
    ],
    members: [
      {
        name: "Kento.S",
        role: "サークル代表 / Frontend Developer",
        grade: "工学部 3年",
        emoji: "💻",
        comment: "大学からプログラミングを始めました！何でも聞いてください。",
        skills: ["React", "TypeScript", "Next.js"]
      }
    ]
  };

  // Instead of fetch('data.json') which fails on file:// protocol,
  // we use the data loaded from data.js
  if (typeof siteData !== 'undefined') {
    renderActivities(siteData.activities);
    renderMembers(siteData.members);
  } else {
    console.warn('siteData not found. Using fallback data.');
    renderActivities(fallbackData.activities);
    renderMembers(fallbackData.members);
  }

});

