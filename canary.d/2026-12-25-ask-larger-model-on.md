### Changed

- **Ask uses the museum's medium model for English questions.** The build now fetches the model's numbers for the
  passages, so from the next deploy a question in English is turned into numbers by the model on a rented server.
  It writes nothing, and if the server is down or slow Ask searches as before.
