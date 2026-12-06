import { sumMoney } from './format.js'

/**
 * Puts each member's deposits together, keeping the order in which members
 * first appear, and notes the member's total on the first of them.
 */
export function byMember(deposits) {
  const groups = Map.groupBy(deposits, (deposit) => deposit.memberId)
  return [...groups.values()].flatMap((own) =>
    own.map((deposit, index) =>
      index === 0
        ? {
            ...deposit,
            memberTotal: sumMoney(own.map((d) => d.amount)),
            memberCount: own.length,
          }
        : deposit,
    ),
  )
}
