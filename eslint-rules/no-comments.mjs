export const DIRECTIVE =
  /^[/*!\s]*(?:eslint|prettier-ignore|@ts-(?:expect-error|ignore|nocheck|check)|@vite-ignore|@jsx|@license|@preserve|SPDX-|[@#]__[A-Z_]+__|<(?:reference|amd-))/;

const noComments = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: { comment: "No comments: rename or restructure so the code explains itself." },
  },
  create({ sourceCode, report }) {
    return {
      Program() {
        sourceCode
          .getAllComments()
          .filter(({ type, value }) => type !== "Shebang" && !DIRECTIVE.test(value))
          .forEach(({ loc }) => report({ loc, messageId: "comment" }));
      },
    };
  },
};

export default noComments;
