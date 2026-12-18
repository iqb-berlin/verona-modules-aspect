import {
  Component, EventEmitter, Input, Output,
  AfterViewInit, Injector, OnDestroy, OnInit, ViewChild, ElementRef,
  ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AnyExtension, Editor } from '@tiptap/core';
import { Underline } from '@tiptap/extension-underline';
import { Superscript } from '@tiptap/extension-superscript';
import { Subscript } from '@tiptap/extension-subscript';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import { TextAlign } from '@tiptap/extension-text-align';
import { Heading } from '@tiptap/extension-heading';
import { Blockquote } from '@tiptap/extension-blockquote';
import { Document } from '@tiptap/extension-document';
import { History } from '@tiptap/extension-history';
import { Text } from '@tiptap/extension-text';
import { Bold } from '@tiptap/extension-bold';
import { Italic } from '@tiptap/extension-italic';
import { Strike } from '@tiptap/extension-strike';
import { Placeholder } from '@tiptap/extension-placeholder';
import { FileService } from 'common/services/file.service';
import ButtonComponentExtension from 'editor/modules/rich-text-editor/extensions/button-component-extension';
import { BlockImage } from 'editor/modules/rich-text-editor/extensions/block-image';
import { InlineImage } from 'editor/modules/rich-text-editor/extensions/inline-image';
import { Tooltip } from 'editor/modules/rich-text-editor/extensions/tooltip';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { CharacterCount } from '@tiptap/extension-character-count';
import { EditorView } from '@tiptap/pm/view';
import { Fragment, Slice } from '@tiptap/pm/model';
import { AnchorId } from 'editor/modules/rich-text-editor/extensions/anchorId';
import { Indent } from 'editor/modules/rich-text-editor/extensions/indent';
import { HangingIndent } from 'editor/modules/rich-text-editor/extensions/hanging-indent';
import { ParagraphExtension } from 'editor/modules/rich-text-editor/extensions/paragraph-extension';
import { FontSize } from 'editor/modules/rich-text-editor/extensions/font-size';
import { BulletListExtension } from 'editor/modules/rich-text-editor/extensions/bullet-list';
import { OrderedListExtension } from 'editor/modules/rich-text-editor/extensions/ordered-list';
import { ListItemExtension } from 'editor/modules/rich-text-editor/extensions/list-item';
import { HorizontalRuleExtension } from 'editor/modules/rich-text-editor/extensions/horizontal-rule';
import ToggleButtonComponentExtension
  from 'editor/modules/rich-text-editor/extensions/toggle-button-component-extension';
import DropListComponentExtension from 'editor/modules/rich-text-editor/extensions/drop-list-component-extension';
import TextFieldComponentExtension from 'editor/modules/rich-text-editor/extensions/text-field-component-extension';
import CheckboxComponentExtension from 'editor/modules/rich-text-editor/extensions/checkbox-component-extension';
import DropdownComponentExtension from 'editor/modules/rich-text-editor/extensions/dropdown-component-extension';
import MathFormulaExtension from 'editor/modules/rich-text-editor/extensions/math-formula-extension';
import { ClozeDocument } from 'common/models/elements/cloze';
import { NonBreakingSpaceHighlight } from 'editor/modules/rich-text-editor/extensions/non-breaking-space-highlight';
import {
  NonBreakingSpaceVisibilityService
} from 'editor/modules/rich-text-editor/services/non-breaking-space-visibility.service';
import { ComboButtonOption } from 'editor/modules/rich-text-editor/components/combo-button/combo-button.component';

@Component({
  selector: 'aspect-rich-text-editor',
  standalone: false,
  templateUrl: './rich-text-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./rich-text-editor.component.scss']
})
export class RichTextEditorComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() content!: string | ClozeDocument;
  @Input() defaultFontSize!: number;
  @Input() clozeMode: boolean = false;
  @Input() showReducedControls: boolean = false;
  /** Offers the text alignment with the reduced controls as well, for a table header cell (#1430). */
  @Input() showTextAlignment: boolean = false;
  @Input() placeholder: string = '';
  @Input() autoFocus: boolean = false;
  @Input() disabled: boolean = false;
  @Input() controlPanelFolded: boolean = true;
  @Input() showWordCounter: boolean = false;
  @Output() contentChange = new EventEmitter<string | ClozeDocument>();
  @ViewChild('imageUpload') imageUpload!: ElementRef;

  selectedFontColor = 'black';
  selectedHighlightColor = 'lightgrey';
  selectedAnchorColor = '#dccce6';
  selectedAnchorIdText = '';
  selectedFontSize: string | null = null;
  selectedIndentSize = 20;

  /** The value is the CSS `list-style-type` written into the text; the label is only what the list shows. */
  readonly bulletListStyles: ComboButtonOption[] = [
    { value: 'disc', label: 'richTextEditor.listStyle.disc' },
    { value: 'circle', label: 'richTextEditor.listStyle.circle' },
    { value: 'square', label: 'richTextEditor.listStyle.square' }
  ];

  readonly orderedListStyles: ComboButtonOption[] = [
    { value: 'decimal', label: 'richTextEditor.listStyle.decimal' },
    { value: 'lower-latin', label: 'richTextEditor.listStyle.lower-latin' },
    { value: 'upper-latin', label: 'richTextEditor.listStyle.upper-latin' },
    { value: 'lower-roman', label: 'richTextEditor.listStyle.lower-roman' },
    { value: 'upper-roman', label: 'richTextEditor.listStyle.upper-roman' },
    { value: 'lower-greek', label: 'richTextEditor.listStyle.lower-greek' }
  ];

  /** Picking the short line from the list; the button itself inserts the full width one. */
  readonly horizontalRuleOptions: ComboButtonOption[] = [
    { value: 'short', label: 'richTextEditor.horizontalRuleShort' }
  ];

  bulletListStyle: string = 'disc';
  orderedListStyle: string = 'decimal';
  lastImageAlignment: 'inline' | 'none' | 'right' | 'left' = 'inline';

  defaultExtensions: AnyExtension[] = [];
  editor!: Editor;
  private ngUnsubscribe = new Subject<void>();

  constructor(private injector: Injector, private dialogService: DialogService,
              public nonBreakingSpaceVisibility: NonBreakingSpaceVisibilityService,
              private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.defaultExtensions = [
      Document, Text, ListItemExtension,
      Underline, Superscript, Subscript,
      /* Tiptap 3 would merge the styles of nested spans into the innermost one. The editor writes one
         span per run, so nested ones only reach it from outside, and of those the innermost one counted
         so far; a text opened and saved again comes out as it did before (#1624). */
      TextStyle.configure({ mergeNestedSpanStyles: false }), Color,
      Bold, Italic, Strike, History,
      Highlight.configure({
        multicolor: true
      }),
      AnchorId,
      TextAlign.configure({
        types: ['paragraph', 'heading']
      }),
      Indent.configure({
        types: ['listItem', 'paragraph'],
        minLevel: 0,
        maxLevel: 4
      }),
      Heading.configure({
        levels: [1, 2, 3, 4]
      }),
      ParagraphExtension,
      FontSize,
      BulletListExtension,
      OrderedListExtension,
      HangingIndent,
      InlineImage,
      BlockImage,
      Blockquote,
      HorizontalRuleExtension,
      CharacterCount.configure(),
      Tooltip,
      MathFormulaExtension(this.injector),
      NonBreakingSpaceHighlight
    ];

    const activeExtensions = [...this.defaultExtensions];
    if (this.clozeMode) {
      activeExtensions.push(
        ToggleButtonComponentExtension(this.injector),
        DropListComponentExtension(this.injector),
        TextFieldComponentExtension(this.injector),
        ButtonComponentExtension(this.injector),
        CheckboxComponentExtension(this.injector),
        DropdownComponentExtension(this.injector)
      );
    }
    this.editor = new Editor({
      extensions: [
        ...activeExtensions,
        Placeholder.configure({
          placeholder: this.placeholder
        })],
      editorProps: {
        handlePaste: RichTextEditorComponent.handlePastePlainText,
        handleDrop: RichTextEditorComponent.handleDropPlainText
      }
    });
    /* The toolbar shows the state of the editor, which also changes without a click on it. ngx-tiptap asks for a
       check when the text or the selection changes, but not when only the format for the next letter does: Ctrl+B
       without a selection (#1903). */
    this.editor.on('transaction', () => this.changeDetectorRef.markForCheck());
    // The current value arrives at once, so an editor opened later shows what the session switched to.
    this.nonBreakingSpaceVisibility.visible
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(visible => this.editor.commands.setNonBreakingSpacesVisible(visible));
  }

  private static handlePastePlainText(view: EditorView, event: ClipboardEvent): boolean {
    const text = RichTextEditorComponent.getPlainText(event.clipboardData);
    if (!text) return false;
    event.preventDefault();
    const { from, to } = view.state.selection;
    RichTextEditorComponent.insertPlainText(view, text, from, to);
    return true;
  }

  private static handleDropPlainText(view: EditorView, event: DragEvent, slice: Slice, moved: boolean): boolean {
    if (moved) return false; // keep default behavior when dragging content within the editor
    const text = RichTextEditorComponent.getPlainText(event.dataTransfer);
    if (!text) return false;
    const dropPos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
    if (dropPos === undefined) return false;
    event.preventDefault();
    RichTextEditorComponent.insertPlainText(view, text, dropPos, dropPos);
    return true;
  }

  private static getPlainText(data: DataTransfer | null): string {
    const text = data?.getData('text/plain');
    if (text) return text;
    // Some sources only provide HTML; strip all markup and keep line breaks
    const html = data?.getData('text/html');
    if (!html) return '';
    const htmlWithLineBreaks = html
      .replace(/<br[^>]*>/gi, '\n')
      .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, '\n');
    return new DOMParser().parseFromString(htmlWithLineBreaks, 'text/html').body.textContent?.trim() ?? '';
  }

  private static insertPlainText(view: EditorView, text: string, from: number, to: number): void {
    const { state, dispatch } = view;
    const lines = text.split(/\r\n?|\n/);
    if (lines.length === 1) {
      dispatch(state.tr.insertText(text, from, to));
      return;
    }
    const paragraphs = lines.map(line => state.schema.nodes.paragraph.create(
      null, line ? state.schema.text(line) : undefined
    ));
    const slice = new Slice(Fragment.fromArray(paragraphs), 1, 1);
    dispatch(state.tr.replaceRange(from, to, slice).scrollIntoView());
  }

  ngAfterViewInit(): void {
    if (this.autoFocus) this.editor.commands.focus();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
    /* ngx-tiptap's EditorDirective never destroys the editor it is given. Destroying it here is what
       makes ProseMirror tear down its node views, which ngx-tiptap then detaches from the application;
       without it every closed editor stayed alive, its node views in every change detection (#1516).
       `?.` because ngOnInit may not have got as far as creating it. */
    this.editor?.destroy();
  }

  toggleBold(): void {
    this.editor.chain().toggleBold().focus().run();
  }

  toggleItalic(): void {
    this.editor.chain().toggleItalic().focus().run();
  }

  toggleUnderline(): void {
    this.editor.chain().toggleUnderline().focus().run();
  }

  toggleStrike(): void {
    this.editor.commands.toggleStrike();
  }

  toggleSuperscript(): void {
    this.editor.chain().toggleSuperscript().focus().run();
  }

  showTooltipPropertiesDialog(): void {
    this.dialogService.showTooltipDialog(
      this.editor.getAttributes('tooltip').tooltipText,
      this.editor.getAttributes('tooltip').tooltipPosition
    ).subscribe(result => {
      if (result) {
        if (result.action === 'delete') {
          this.editor.chain().focus().unsetTooltip().run();
        } else {
          this.editor.chain().focus().setTooltip({
            tooltipText: result.tooltipText,
            tooltipPosition: result.tooltipPosition
          }).run();
        }
      }
    });
  }

  toggleSubscript(): void {
    this.editor.chain().toggleSubscript().focus().run();
  }

  applyFontSize(size: string | null): void {
    this.selectedFontSize = size;
    this.editor.commands.setFontSize(size);
  }

  applyFontColor(): void {
    this.editor.chain().focus().setColor(this.selectedFontColor).run();
  }

  applyHighlightColor(): void {
    this.editor.chain().focus().toggleHighlight({ color: this.selectedHighlightColor }).run();
  }

  applyAnchorId(): void {
    const id = this.getAnchorIdFromSelection();
    if (id) {
      const activeAnchorId = this.editor.getAttributes('anchorId').anchorId;
      const activeAnchorColor = this.editor.getAttributes('anchorId').anchorColor;
      const activeParentAnchorId = this.editor.getAttributes('anchorId').parentAnchorId;
      const activeParentAnchorColor = this.editor.getAttributes('anchorId').parentAnchorColor;
      if (activeParentAnchorId) { // reset nested child
        if (this.selectedAnchorColor === activeParentAnchorColor || this.selectedAnchorColor === activeAnchorColor) {
          this.editor.chain().focus().setAnchorId({
            anchorId: activeParentAnchorId,
            parentAnchorId: '',
            anchorColor: activeParentAnchorColor,
            parentAnchorColor: ''
          }).run();
        } else { // set new color for nested Child
          this.editor.chain().focus().setAnchorId({
            anchorId: activeAnchorId,
            parentAnchorId: activeParentAnchorId,
            anchorColor: this.selectedAnchorColor,
            parentAnchorColor: activeParentAnchorColor
          }).run();
        }
      } else { // standard toggle
        this.editor.chain().focus().toggleAnchorId({
          anchorId: id,
          parentAnchorId: (activeAnchorId !== id) ? activeAnchorId : '',
          anchorColor: this.selectedAnchorColor,
          parentAnchorColor: (activeAnchorId !== id) ? activeAnchorColor : ''
        }).run();
      }
      this.resetSelectedAnchorIdText();
    } else {
      console.warn('No text selected for anchor!');
    }
  }

  private getAnchorIdFromSelection(): string {
    const selection = window?.getSelection()?.toString() || this.selectedAnchorIdText;
    return selection.replace(/[^0-9a-zA-Z]/g, '_').substring(0, 20);
  }

  private resetSelectedAnchorIdText(): void {
    this.selectedAnchorIdText = '';
  }

  alignText(direction: string): void {
    this.editor.chain().focus().setTextAlign(direction).run();
  }

  indent(): void {
    this.editor.commands.indent(this.selectedIndentSize);
  }

  outdent(): void {
    this.editor.commands.outdent(this.selectedIndentSize);
  }

  toggleBulletList(): void {
    this.editor.chain().toggleBulletList().focus().run();
    this.editor.commands.setBulletListStyle(this.bulletListStyle);
  }

  toggleOrderedList(): void {
    this.editor.chain().toggleOrderedList().focus().run();
    this.editor.commands.setOrderedListStyle(this.orderedListStyle);
    this.editor.commands.setOrderedListFontSize(this.selectedFontSize);
  }

  applyListStyle(listType: string, style: string): void {
    if (listType === 'bulletList') {
      this.bulletListStyle = style;
      this.editor.commands.setBulletListStyle(style);
      if (!this.editor.isActive('bulletList')) {
        this.toggleBulletList();
      }
    } else {
      this.orderedListStyle = style;
      this.editor.commands.setOrderedListStyle(style);
      this.editor.commands.setOrderedListFontSize(this.selectedFontSize);
      if (!this.editor.isActive('orderedList')) {
        this.toggleOrderedList();
      }
    }
  }

  toggleHeading(level?: string): void {
    if (!level) {
      this.editor.commands.toggleNode('heading', 'paragraph');
    } else {
      this.editor.commands.toggleHeading({ level: Number(level) as 1 | 2 | 3 | 4 });
    }
  }

  applyParagraphStyle(margin: number): void {
    this.editor.commands.setMargin(margin);
  }

  insertSpecialChar(char: string): void {
    this.editor.chain().insertContent(char).focus().run();
  }

  hangIndent(): void {
    this.editor.commands.indent(this.selectedIndentSize);
    this.editor.commands.hangIndent(this.selectedIndentSize);
  }

  unhangIndent(): void {
    this.editor.commands.outdent(this.selectedIndentSize);
    this.editor.commands.unhangIndent(this.selectedIndentSize);
  }

  async insertImage(): Promise<void> {
    this.lastImageAlignment = 'inline';
    this.imageUpload.nativeElement.click();
  }

  async insertBlockImage(alignment: 'none' | 'right' | 'left'): Promise<void> {
    this.lastImageAlignment = alignment;
    this.imageUpload.nativeElement.click();
  }

  onImageUpload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      FileService.readFileAsText(file, true).then(base64 => {
        if (FileService.isResizable(file.type)) {
          this.dialogService.showImageResizeDialog(base64, {}).subscribe(async options => {
            if (options) {
              const imgSrc = await FileService.scaleImage(base64, options);
              this.insertResizedImage(imgSrc);
            }
          });
        } else {
          this.insertResizedImage(base64);
        }
      });
    }
  }

  private insertResizedImage(imgSrc: string): void {
    if (this.lastImageAlignment === 'inline') {
      this.editor.commands.insertInlineImage({ src: imgSrc });
    } else {
      const style = this.lastImageAlignment === 'none' ? '' :
        `float: ${this.lastImageAlignment}; margin-${this.lastImageAlignment === 'left' ? 'right' : 'left'}: 10px;`;
      this.editor.commands.insertBlockImage({ src: imgSrc, style });
    }
  }

  toggleBlockquote(): void {
    this.editor.commands.toggleBlockquote();
  }

  insertLine(shortLine?: boolean): void {
    shortLine ? this.editor.commands.setHorizontalRuleShort() : this.editor.commands.setHorizontalRule();
  }

  insertToggleButton(): void {
    this.editor.commands.insertContent('<aspect-nodeview-toggle-button></aspect-nodeview-toggle-button>');
    this.editor.commands.focus();
  }

  insertDropList(): void {
    this.editor.commands.insertContent('<aspect-nodeview-drop-list></aspect-nodeview-drop-list>');
    this.editor.commands.focus();
  }

  insertDropdown(): void {
    this.editor.commands.insertContent('<aspect-nodeview-dropdown></aspect-nodeview-dropdown>');
    this.editor.commands.focus();
  }

  insertTextField(): void {
    this.editor.commands.insertContent('<aspect-nodeview-text-field></aspect-nodeview-text-field>');
    this.editor.commands.focus();
  }

  insertButton() {
    this.editor.commands.insertContent('<aspect-nodeview-button></aspect-nodeview-button>');
    this.editor.commands.focus();
  }

  insertCheckbox() {
    this.editor.commands.insertContent('<aspect-nodeview-checkbox></aspect-nodeview-checkbox>');
    this.editor.commands.focus();
  }

  insertFormula() {
    this.editor.commands.insertContent('<aspect-nodeview-math-formula></aspect-nodeview-math-formula>');
    this.editor.commands.focus();
  }
}
