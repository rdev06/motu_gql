import { parse, visit, DocumentNode, OperationDefinitionNode, FieldNode, ArgumentNode, ValueNode } from 'graphql';

interface ParsedGraphQLQuery {
  operationType: string;
  operationName: string;
  fields: Record<string, any>;
  args: Record<string, any>;
}

const valueNodeToValue = (node: ValueNode): any => {
  switch (node.kind) {
    case 'IntValue':
      return parseInt(node.value, 10);
    case 'FloatValue':
      return parseFloat(node.value);
    case 'StringValue':
      return node.value;
    case 'BooleanValue':
      return node.value; 
    case 'ObjectValue':
      return node.fields.reduce((obj: Record<string, any>, field) => { 
        obj[field.name.value] = valueNodeToValue(field.value);
        return obj;
      }, {});
    case 'ListValue':
      return node.values.map(valueNodeToValue);
    default:
      return null;
  }
};

const parseQuery = (query: string): ParsedGraphQLQuery | null => {
  try {
    const document: DocumentNode = parse(query);
    console.log("AST------------->",document); 
    let operationType = '';
    let operationName = '';
    const fields: Record<string, any> = {}; 
    const args: Record<string, any> = {};  

    visit(document, {
      OperationDefinition(node: OperationDefinitionNode) {
        console.log("NODE--->",node);
        operationType = node.operation;
        operationName = node.name?.value || 'UnnamedOperation';  // issue

        node.selectionSet?.selections.forEach((selection) => {
          if (selection.kind === 'Field') {
            const field = selection as FieldNode;
            fields[field.name.value] = field.selectionSet?.selections.map((sel) => (sel as FieldNode).name.value);

            field.arguments?.forEach((arg) => {
              const argument = arg as ArgumentNode;
              args[argument.name.value] = valueNodeToValue(argument.value);
            });
          }
        });
      },
    });

    return {
      operationType,
      operationName,
      fields,
      args,
    };
  } catch (error) {
    console.error('Error parsing query:', error);
    return null;
  }
};

export default parseQuery;