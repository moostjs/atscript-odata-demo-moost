// The Sold column the server adds to Coffees, which the service doesn't have: a declared decoration that the
// Coffees controller fills (src/server/controllers.ts). https://db.atscript.dev/http/customization#declared-decorations
export interface CoffeeSales {
    @meta.label 'Sold'
    @db.unit 'kg'
    @ui.table.width '9ch'
    soldKg?: number.int
}
