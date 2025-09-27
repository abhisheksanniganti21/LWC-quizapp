import { LightningElement } from 'lwc';

export default class QuizApp extends LightningElement {
  // component state
  isSubmitted = false;
  correctAnswers = 0;

  // question bank -> add a `value` holder and `options` for radio-group
  myQuestions = [
    {
      id: 'Question1',
      question: 'What is the capital of India?',
      answers: { a: 'Delhi', b: 'Mumbai', c: 'Chennai', d: 'Kolkata' },
      correctAnswer: 'a'
    },
    {
      id: 'Question2',
      question: 'What is the capital of USA?',
      answers: { a: 'New York', b: 'Washington DC', c: 'Los Angeles', d: 'San Francisco' },
      correctAnswer: 'b'
    },
    {
      id: 'Question3',
      question: 'What is the capital of UK?',
      answers: { a: 'London', b: 'Manchester', c: 'Birmingham', d: 'Liverpool' },
      correctAnswer: 'a'
    }
  ].map(q => ({
    ...q,
    value: undefined,                                    // user selection goes here
    options: Object.entries(q.answers).map(([value, label]) => ({ label, value })),
    feedbackText: '',                                     // derived after submit
    feedbackClass: ''                                     // derived after submit
  }));

  // ---------- getters ----------
  get allNotSelected() {
    // disable Submit until every question has a value
    return this.myQuestions.some(q => q.value === undefined);
  }

  get progressPercent() {
    const answered = this.myQuestions.filter(q => q.value !== undefined).length;
    return Math.round((answered / this.myQuestions.length) * 100);
  }

  get scoreClass() {
    const isFull = this.correctAnswers === this.myQuestions.length;
    return `slds-text-heading_large ${isFull ? 'slds-text-color_success' : 'slds-text-color_error'}`;
  }

  // ---------- handlers ----------
  changeHandler(event) {
    const { name, value } = event.target; // name = quiz.id, value = a/b/c/d

    // immutable update: map and replace only the changed question's value
    this.myQuestions = this.myQuestions.map(q =>
      q.id === name ? { ...q, value } : q
    );

    // if user changes an answer after submit, clear results to encourage re-submit
    if (this.isSubmitted) {
      this.isSubmitted = false;
      this.correctAnswers = 0;
      // also clear per-question feedback
      this.myQuestions = this.myQuestions.map(q => ({ ...q, feedbackText: '', feedbackClass: '' }));
    }
  }

  submitHandler(event) {
    event.preventDefault();

    // compute score
    const correct = this.myQuestions.filter(q => q.value === q.correctAnswer).length;
    this.correctAnswers = correct;
    this.isSubmitted = true;

    // decorate each question with feedback for the template (no method calls there)
    this.myQuestions = this.myQuestions.map(q => {
      const ok = q.value === q.correctAnswer;
      return {
        ...q,
        feedbackText: ok ? 'Correct' : `Wrong (Answer: ${q.correctAnswer.toUpperCase()})`,
        feedbackClass: ok ? 'slds-text-color_success' : 'slds-text-color_error'
      };
    });
  }

  resetHandler() {
    this.isSubmitted = false;
    this.correctAnswers = 0;

    // clear selections & feedback immutably
    this.myQuestions = this.myQuestions.map(q => ({
      ...q,
      value: undefined,
      feedbackText: '',
      feedbackClass: ''
    }));
  }
}
