



// import { createSignal } from "solid-js";
// import { For } from "solid-js";
// import styles from "./post.module.css";

// interface TextStyleProps {
//   text: {
//     annotations: {
//       bold: boolean;
//       code: boolean;
//       color: string;
//       italic: boolean;
//       strikethrough: boolean;
//       underline: boolean;
//     };
//     text: {
//       content: string;
//       link: {
//         url: string;
//       };
//     };
//   }[];
// }

// export const Text = ({ text }: TextStyleProps) => {
//   if (!text) {
//     return null;
//   }
//   return (
//     <For each={text} fallback={<></>}>
//       {({
//         annotations: { bold, code, color, italic, strikethrough, underline },
//         text,
//       }) => (
//         <span
//           class={[
//             bold ? styles.bold : "",
//             code ? styles.code : "",
//             italic ? styles.italic : "",
//             strikethrough ? styles.strikethrough : "",
//             underline ? styles.underline : "",
//           ].join(" ")}
//           style={color !== "default" ? { color } : {}}
//         >
//           {text.link ? (
//             <a href={text.link.url}>{text.content}</a>
//           ) : (
//             text.content
//           )}
//         </span>
//       )}
//     </For>
//   );
// };

// interface BlockType {
//   type: string;
//   [key: string]: any;
// }

// const renderNestedList = (block: BlockType) => {
//   const { type } = block;
//   const value = block[type];
//   if (!value) return null;

//   const isNumberedList = value.children[0].type === "numbered_list_item";

//   return isNumberedList ? (
//     <ol>
//       <For each={value.children}>
//         {(block: BlockType) => renderBlock(block)}
//       </For>
//     </ol>
//   ) : (
//     <ul>
//       <For each={value.children}>
//         {(block: BlockType) => renderBlock(block)}
//       </For>
//     </ul>
//   );
// };

// export const renderBlock = (block: BlockType) => {
//   const { type, id } = block;
//   const value = block[type];

//   switch (type) {
//     case "paragraph":
//       return (
//         <p>
//           <Text text={value.rich_text} />
//         </p>
//       );

//     case "heading_1":
//       return (
//         <h1>
//           <Text text={value.rich_text} />
//         </h1>
//       );

//     case "heading_2":
//       return (
//         <h2>
//           <Text text={value.rich_text} />
//         </h2>
//       );

//     case "heading_3":
//       return (
//         <h3>
//           <Text text={value.rich_text} />
//         </h3>
//       );

//     case "bulleted_list": {
//       return (
//         <ul>
//           <For each={value.children}>
//             {(child: BlockType) => renderBlock(child)}
//           </For>
//         </ul>
//       );
//     }

//     case "numbered_list": {
//       return (
//         <ol>
//           <For each={value.children}>
//             {(child: BlockType) => renderBlock(child)}
//           </For>
//         </ol>
//       );
//     }

//     case "bulleted_list_item":
//     case "numbered_list_item":
//       return (
//         <li>
//           <Text text={value.rich_text} />
//           {!!value.children && renderNestedList(block)}
//         </li>
//       );

//     // case "to_do":
//     //   return (
//     //     <div>
//     //       <label htmlFor={id}>
//     //         <input type="checkbox" id={id} defaultChecked={value.checked} />{" "}
//     //         <Text text={value.rich_text} />
//     //       </label>
//     //     </div>
//     //   );

//     case "toggle":
//       return (
//         <details>
//           <summary>
//             <Text text={value.rich_text} />
//           </summary>
//           <For each={block.children}>
//             {(child: BlockType) => <>{renderBlock(child)}</>}
//           </For>
//         </details>
//       );

//     // case "child_page":
//     //   return (
//     //     <div className={styles.childPage}>
//     //       <strong>{value.title}</strong>
//     //       <For each={block.children}>
//     //         {(child: BlockType) => renderBlock(child)}
//     //       </For>
//     //     </div>
//     //   );

//     // case "image":
//     //   const src =
//     //     value.type === "external" ? value.external.url : value.file.url;
//     //   const caption = value.caption ? value.caption[0]?.plain_text : "";
//     //   return (
//     //     <figure>
//     //       <img src={src} alt={caption} />
//     //       {caption && <figcaption>{caption}</figcaption>}
//     //     </figure>
//     //   );

//     // case "divider":
//     //   return <hr key={id} />;

//     // case "quote":
//     //   return <blockquote key={id}>{value.rich_text[0].plain_text}</blockquote>;

//     // case "code":
//     //   return (
//     //     <pre className={styles.pre}>
//     //       <code className={styles.code_block} key={id}>
//     //         {value.rich_text[0].plain_text}
//     //       </code>
//     //     </pre>
//     //   );

//     // case "file":
//     //   const src_file =
//     //     value.type === "external" ? value.external.url : value.file.url;
//     //   const splitSourceArray = src_file.split("/");
//     //   const lastElementInArray = splitSourceArray[splitSourceArray.length - 1];
//     //   const caption_file = value.caption ? value.caption[0]?.plain_text : "";
//     //   return (
//     //     <figure>
//     //       <div className={styles.file}>
//     //         📎 <a href={src_file}>{lastElementInArray.split("?")[0]}</a>
//     //       </div>
//     //       {caption_file && <figcaption>{caption_file}</figcaption>}
//     //     </figure>
//     //   );

//     // case "bookmark":
//     //   const href = value.url;
//     //   return (
//     //     <a href={href} target="_brank">
//     //       {href}
//     //     </a>
//     //   );

//     // case "table": {
//     //   return (
//     //     <table>
//     //       <tbody>
//     //         <For each={block.children}>
//     //           {(child: BlockType, i) => {
//     //             const RowElement =
//     //               value.has_column_header && i == 0 ? "th" : "td";
//     //             return (
//     //               <tr key={child.id}>
//     //                 <For each={child.table_row?.cells}>
//     //                   {(cell, i) => (
//     //                     <RowElement key={`${cell.plain_text}-${i}`}>
//     //                       <Text text={cell} />
//     //                     </RowElement>
//     //                   )}
//     //                 </For>
//     //               </tr>
//     //             );
//     //           }}
//     //         </For>
//     //       </tbody>
//     //     </table>
//     //   );
//     // }

//     // case "column_list": {
//     //   return (
//     //     <div className={styles.row}>
//     //       <For each={block.children}>
//     //         {(block: BlockType) => renderBlock(block)}
//     //       </For>
//     //     </div>
//     //   );
//     // }

//     // case "column": {
//     //   return (
//     //     <div>
//     //       <For each={block.children}>
//     //         {(child: BlockType) => renderBlock(child)}
//     //       </For>
//     //     </div>
//     //   );
//     // }

//     default:
//       return `❌ Unsupported block (${
//         type === "unsupported" ? "unsupported by Notion API" : type
//       })`;
//   }
// };
