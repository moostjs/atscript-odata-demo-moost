// Coffees as the screens read them: every field of the service's Coffee, plus Sold, which the service doesn't have:
// the kg of the coffee in the orders that weren't cancelled. The host serving the view fills it after each read: the
// Moost server's controller (computeHost) or the browser's client factory (odata.computeHost). Writes go to Coffees.
// https://db.atscript.dev/views/host-computed
import { Coffee } from '../generated/roastery'

@db.view 'CoffeeRows'
@db.view.for Coffee
@db.view.writable
@db.space 'roastery'
export interface CoffeeRow extends Coffee {
    @meta.label 'Sold'
    @db.unit 'kg'
    @ui.table.width '11ch'
    @db.compute.host 'ID'
    soldKg?: number.int
}
