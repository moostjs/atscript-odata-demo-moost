// The Ordered column the server adds to Coffees, which the service doesn't have: the kg of the coffee in every order's
// items, a declared decoration that the Coffees controller fills (src/server/controllers.ts).
// https://db.atscript.dev/http/customization#declared-decorations
export interface CoffeeSales {
    @meta.label 'Ordered'
    @db.unit 'kg'
    @ui.table.width '11ch'
    orderedKg?: number.int
}
