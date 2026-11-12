# Ummi Progressive Web App

Ummi is a progressive web app that provides information and tools for people in addiction recovery

## Code Style

- Use React JSX JavaScript and the .jsx extension for all new components
- Use vanilla Javascript for all data files and the .js extension
- Use the '@aliasname' syntax for import statements using aliases define in vite.config.js
- Follow ESLint configuration
- Use 2 spaces for indentation

## Architecture

- Follow MVC pattern
- Keep components under 200 lines
- Use descriptive names for components
- Use .scss files and selectors for css styling
- Scss files for components should have the same name as the component, except with the starting letter as lovercase and use the .scss extension
- Component .scss files should be imported into the component .jsx file
- Use css variables from globals.css for component styling
- Use dependency injection
- If a component requires child components move these into a separate file next to the parent
- If a child component implements generic functionality always check to see if a component already exists with the required functionality.
- Use existing generic components that offer the required functionality instead of creating new components.
- Create new components inside a directory with the same name but with a lowerscase first letter.
- Use Zustand for state management.
- Check existing Zustand stores in the "stores" directory for appropriate stores to use for state management.

- Create hooks in src/hooks directory
- Any hook created should use the "hook[Hookname].js" naming format. The Hook name in the filename should be uppercase
- Configuration files should be created in "src/data"
- String should be used from the object in config.js
- New component strings should be added into config.js using the foillowing object template:
{
    name: "book-of-small-wins",
    title: "Book Of Small Wins",
    slug: "book-of-small-wins",
    url: "book-of-small-wins",
    btnLabel: "Book of Small Wins",
    actions: {
        instructions: {
            btns: {
                open: "Instructions",
                close: "Close",
            },
        },
        wins: {
            checkbox: {
                label: "",
            },
            save: {
                title: "",
                msg: "",
                incomplete: {
                    title: "",
                    msg: "",
                },

                success: {
                    title: "",
                    msg: "",
                },
                disabled: {
                    title: "",
                    msg: '',
                },

                confirm: {
                    title: "",
                    msg: "",
                    btn: {
                        confirm: "",
                        cancel:"",
                    },
                },
            },
            clear: {
                title: "",
                msg: "",
                btn: {
                    confirm: "Okay",
                    cancel: "Cancel",
                },
            },

            confirm: {
                title: "",
                msg: "",
                btn: {
                    confirm: "Okay",
                    cancel: "Cancel",
                },
            },
            delete: {
                confirm: {
                    title: "",
                    msg: "",
                },
                noneSaved: {
                    title: "",
                    msg: "",
                },
            },
        },
    },
    feature:{        
        unused: {
            cta: {
                title: "",
                content: [
                    "",
                    "",
                ],
            },
            btn: {
                label:"",
            },
        used: {
            cta: {
                title: "",
                content: [
                    "",
                    "",
                ],
            },
            btn: {
                label:"",
            },
        },
        
    },
}

## Testing


## Security

- Never commit API keys or secrets
- Validate all user inputs
- Use parameterized queries for database access
- All data should be encrypted in-flight and at-rest.
- All data should use existing local Storage IndexedDB called "ummi-db"
- Use appropriate functions in crypto.js and db.js in the src/utils directory to store and encrypt data
- Do not use remote data storage.