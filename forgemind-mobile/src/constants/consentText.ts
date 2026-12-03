/** All local/Gemini consent copy. Edit text here without changing gate logic. */
export const CONSENT_TEXT = {
  assistant: (provider: 'gemini' | 'groq') => ({
    title: `Allow this ${provider === 'groq' ? 'Groq' : 'Gemini'} request?`,
    message: `ForgeMind will send only saved question IDs and their kinds to ${provider === 'groq' ? 'Groq, which processes requests in the United States' : 'Google Gemini'} to rank your next steps. No typed answers, images, project names, prices or quantities are sent. You may say No and keep using rules. This Yes applies to this send only. A provider change needs a new Yes. Suggestions change nothing until you tap Apply.`,
  }),
  local: {
    title: 'Use AI to read your image?',
    body: [
      'To find the costume pieces in your picture, ForgeMind sends it to our own AI service. No other company receives it.',
      'What is sent: the image you chose, and nothing else from your phone.',
      'Why: to find pieces and colors and suggest materials for your project.',
      'What we keep: our AI service reads your image in its working memory and does not save it. A copy of your image is saved on your phone. The app does not delete it automatically.',
      'Who can see it: only the ForgeMind AI service, while it analyzes your image.',
      'You can say no. If you do, nothing is sent, and you can enter your pieces by hand. You review every result before it is saved. The AI only suggests.',
      'We will remember your choice. You can change it any time in Profile.',
      'Your rights and questions: you may ask to see, correct, or delete your data, or withdraw this consent at any time. Contact the ForgeMind research team at Cavite State University - Bacoor City Campus, Lily Street, Phase II, Soldiers Hills IV, Molino VI, City of Bacoor, Cavite 4102, Philippines. Email: cvsubacoor@cvsu.edu.ph. Tel: (046) 476-5029.',
    ].join('\n\n'),
    allow: 'Allow and continue',
    decline: 'No, enter by hand',
    retry: 'Review AI choice and retry',
  },
  learning: {
    info: 'Saving your project does not automatically submit learning data. Only confirmed labels can be submitted here. This feature sends no photo, image path, component names or notes.',
    optional: 'Optional. Share confirmed labels to help the app improve. Nothing is sent unless you agree.',
    checkbox: 'Help improve ForgeMind. Save the piece labels I confirm (not my photo) for up to 90 days so the system can learn from them. You can turn this off at any time.',
    note: 'Unchecking this box does not delete labels you saved before. No training starts on its own.',
    review: 'Review learning-label consent',
    save: 'Save confirmed learning labels',
  },
  gemini: {
    title: 'Send this image for analysis?',
    body: [
      "This image will be sent through the ForgeMind backend to Google's Gemini service, which describes the clothes in it.",
      'A fixed clothing instruction is sent together with your image.',
      'If the first try fails, the image may be sent again.',
      "Depending on the terms of the Google account used, images sent may be used to improve Google's products and may be reviewed by people.",
      'Only send drawn character art. Never send a photo of a real person.',
      'You will be asked every time.',
    ].join('\n\n'),
    artOnly: 'This is drawn character art. It is not a photo of a real person.',
    send: 'Send',
    cancel: 'Cancel',
  },
  groq: {
    title: 'Send this image for analysis?',
    body: [
      'To find the costume pieces in your picture, ForgeMind sends it through our server to Groq, an AI company that processes it in the United States. Groq says it does not keep requests by default, except short-term records (up to 30 days) it may keep to fix errors or check for abuse. You can say No. Then you enter the pieces yourself.',
      'Only send drawn character art. Never send a photo of a real person.',
      'You will be asked every time.',
    ].join('\n\n'),
    artOnly: 'This is drawn character art. It is not a photo of a real person.',
    send: 'Send',
    cancel: 'Cancel',
  },
  planning: (provider: 'gemini' | 'groq', request: 'build' | 'budget' = 'build') => {
    const providerName = provider === 'groq' ? 'Groq' : 'Gemini';
    const suggestionsOnly = 'This generates suggestions only. Decline to keep editing manually. You may decline every future request.';
    const budgetData = 'your skill bucket, component count, count of components with missing prices, budget assessment category and whether a component is over its ceiling.';
    return {
      providerName,
      title: request === 'budget' ? `Allow this ${providerName} request?` : `Allow ${providerName} planning for this request?`,
      message: request === 'build'
        ? (provider === 'groq'
          ? 'ForgeMind will send your request through the ForgeMind server to Groq, an AI company that processes it in the United States. What is sent: the selected piece names, categories, descriptions, suggested construction methods/tools, materials and approach choices, your skill, budget, component ceilings, recorded spending, confirmed prices, deadline, tools, resource descriptions and available inventory categories, colors and condition. Inventory summaries include up to 64 relevant entries. No images, account IDs or project IDs are sent.'
          : 'ForgeMind will send Google Gemini the selected piece names, categories, descriptions, suggested construction methods/tools, materials and approach choices, your skill, budget, component ceilings, recorded spending, confirmed prices, deadline, tools, resource descriptions and available inventory categories, colors and condition. Inventory summaries include up to 64 relevant entries. No images, account IDs or project IDs are sent.') + ' ' + suggestionsOnly
        : provider === 'groq'
          ? 'ForgeMind will send your request through the ForgeMind server to Groq, an AI company that processes it in the United States. What is sent: ' + budgetData + ' This helps explain risks and alternatives. No images, names, account IDs, exact amounts or full brief are sent to Groq. Allow applies to this request only. Decline to continue with calculations and manual editing. No saved project values change. ' + suggestionsOnly
          : 'The ForgeMind backend will send Google Gemini ' + budgetData + ' This helps explain risks and alternatives. No images, names, account IDs, exact amounts or full brief are sent to Gemini. Allow applies to this request only. Decline to continue with calculations and manual editing. No saved project values change.',
      actionLabel: 'Allow this request',
      suggestionsOnly,
    };
  },
  profile: {
    title: 'AI image consent',
    description: (provider: 'gemini' | 'groq') => 
      `Choose how Check pieces uses our own AI service. This choice is saved for this account on this device. ${provider === 'gemini' ? 'Gemini' : 'Groq'} still asks each time.`,
    current: 'Current choice',
    loading: 'Loading AI choice...',
    saving: 'Saving AI choice...',
    saved: 'AI choice saved.',
    choices: { ask: 'Ask', allowed: 'Allowed', declined: 'Declined' },
    details: {
      ask: 'Ask before sending a new reference image.',
      allowed: 'Send new reference images without asking again.',
      declined: 'Do not send reference images. Enter pieces by hand.',
    },
  },
  errors: {
    account: 'Sign in to choose how AI reads your image.',
    read: 'Could not read your AI choice. Nothing was sent. Try again.',
    save: 'Could not save your AI choice. Nothing was sent. Try again.',
    invalid: 'This AI choice could not be read. Nothing was sent.',
    policy: 'The learning policy changed. Saving labels is unavailable.',
  },
} as const;
