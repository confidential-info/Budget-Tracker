import { useState } from 'react';
import { CloseButton, Description, Dialog, DialogPanel, DialogTitle, Input } from '@headlessui/react';
import EmojiPicker from 'emoji-picker-react';

function FormDialog({
  isOpen,
  onClose,
  title,
  fields = [],
  submitText = 'Submit',
  onSubmit,
  cancelText = 'Cancel',
  onCancel,
  submitDisabled = false,
}) {
  // Only UI state: emoji picker visibility
  const [emojiPickers, setEmojiPickers] = useState({});

  const toggleEmojiPicker = (fieldId) => {
    setEmojiPickers(prev => ({ ...prev, [fieldId]: !prev[fieldId] }));
  };

  const handleEmojiSelect = (fieldId, emoji) => {
    const field = fields.find(f => f.id === fieldId);
    field?.onChange?.(emoji);
    setEmojiPickers(prev => ({ ...prev, [fieldId]: false }));
  };

  const handleSubmit = async () => {
    if (onSubmit) await onSubmit();
  };

  const handleCancel = () => {
    onCancel?.();
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target.classList.contains('fixed') && e.target.classList.contains('inset-0')) {
      setEmojiPickers({});
    }
  };

  if (!isOpen) return null;

  // Group fields by row based on colSpan
  const groupedFields = fields.reduce((rows, field) => {
    const colSpan = field.colSpan || 'full';
    const lastRow = rows[rows.length - 1];
    
    if (colSpan === 'half' && lastRow && lastRow.length === 1 && lastRow[0].colSpan === 'half') {
      // Add to existing half-width row
      lastRow.push(field);
    } else {
      // Start new row
      rows.push([field]);
    }
    return rows;
  }, []);

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-5">
      <div 
        className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-surface-overlay"
        onClick={handleOverlayClick}
      >
        <DialogPanel className="max-w-lg w-full space-y-4 border border-line-primary bg-surface-card text-content-primary p-5 rounded-md">
          <DialogTitle className="font-bold text-lg">{title}</DialogTitle>
          <Description>
            {groupedFields.map((row, rowIndex) => (
              <div key={rowIndex} className="flex gap-4">
                {row.map((field, fieldIndex) => {
                  const colSpan = field.colSpan || 'full';
                  const fieldClass = colSpan === 'half' ? 'flex-1' : 'w-full';
                  
                  // Emoji picker field
                  if (field.type === 'emoji-picker') {
                    const isPickerOpen = emojiPickers[field.id] || false;
                    const currentEmoji = field.value || '😊';
                    
                    return (
                      <div key={`${rowIndex}-${fieldIndex}`} className={`mt-2 relative ${fieldClass}`}>
                        <h2 className='text-sm font-medium my-1'>{field.label}</h2>
                        <div className="relative">
                          <button
                            type="button"
                            className='h-11 w-11 rounded-md border-2 border-line-input bg-surface-control hover:bg-surface-control-hover text-2xl flex items-center justify-center'
                            onClick={() => toggleEmojiPicker(field.id)}
                          >
                            {currentEmoji}
                          </button>
                          {isPickerOpen && (
                            <div className="absolute z-20 mt-1 bg-surface-card border border-line-primary rounded-lg shadow-lg p-1">
                              <EmojiPicker onEmojiClick={(e) => handleEmojiSelect(field.id, e.emoji)} />
                            </div>
                          )}
                        </div>
                        {field.error && <p className="text-content-danger text-xs mt-1">{field.error}</p>}
                      </div>
                    );
                  }

                  // Select field
                  if (field.type === 'select') {
                    return (
                      <div key={`${rowIndex}-${fieldIndex}`} className={`mt-2 ${fieldClass}`}>
                        <h2 className='text-sm font-medium my-1'>{field.label}</h2>
                        <select
                          name={field.id}
                          className="border-2 border-line-input w-full p-2 text-sm rounded-lg px-4 bg-surface-input text-content-primary placeholder:text-content-placeholder"
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange?.(e.target.value)}
                          disabled={field.disabled}
                        >
                          {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {field.error && <p className="text-content-danger text-xs mt-1">{field.error}</p>}
                      </div>
                    );
                  }

                  // Custom render
                  if (field.render) {
                    return (
                      <div key={`${rowIndex}-${fieldIndex}`} className={`mt-2 ${fieldClass}`}>
                        <h2 className='text-sm font-medium my-1'>{field.label}</h2>
                        {field.render({
                          value: field.value ?? '',
                          onChange: field.onChange,
                          field,
                        })}
                        {field.error && <p className="text-content-danger text-xs mt-1">{field.error}</p>}
                      </div>
                    );
                  }

                  // Standard input - reads value from props, calls field.onChange directly
                  return (
                    <div key={`${rowIndex}-${fieldIndex}`} className={`mt-2 ${fieldClass}`}>
                      <h2 className='text-sm font-medium my-1'>{field.label}</h2>
                      <Input
                        name={field.id}
                        type={field.type || 'text'}
                        placeholder={field.placeholder || ''}
                        className="border-2 border-line-input w-full p-2 text-sm rounded-lg px-4 bg-surface-input text-content-primary placeholder:text-content-placeholder"
                        value={field.value ?? ''}
                        onChange={(e) => field.onChange?.(e.target.value)}
                        disabled={field.disabled}
                      />
                      {field.error && <p className="text-content-danger text-xs mt-1">{field.error}</p>}
                    </div>
                  );
                })}
              </div>
            ))}
          </Description>
          <CloseButton>
            <div className="flex gap-4 justify-end mt-4">
              <button className='inline-block rounded border border-button-secondary-border bg-button-secondary px-4 py-2 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover' onClick={handleCancel}>
                {cancelText}
              </button>
              <button disabled={submitDisabled} onClick={handleSubmit} className='inline-block rounded border border-button-default-border bg-button-default px-4 py-2 text-sm font-medium text-button-default-text hover:bg-button-default-hover focus:outline-none focus:ring-2 focus:ring-focus active:bg-button-default-hover disabled:opacity-50 disabled:cursor-not-allowed'>
                {submitText}
              </button>
            </div>
          </CloseButton>
        </DialogPanel>
      </div>
    </Dialog>
  );
}

export default FormDialog;