// The name of a class as one says it, with its article. A round that is only counted, or
// that is named after what one does in it, has no name for the loudspeakers.
export const classOf=(name:string)=>/^(?:(?:Course|Round) \d|Final [A-Z]$|Against the clock|Schooling)/.test(name)?undefined:name.replace(/^(?:the )?/i,'the ')
